<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryTransferDraftController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tenantId = $this->tenantId($request);

        return response()->json(DB::table('inventory_transfer_drafts')->where('tenant_id', $tenantId)
            ->orderByDesc('id')->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $tenantId = $this->tenantId($request);
        $data = $request->validate([
            'inventory_batch_id' => ['required', 'integer', 'min:1'],
            'source_branch_id' => ['required', 'integer', 'min:1'],
            'destination_branch_id' => ['required', 'integer', 'min:1', 'different:source_branch_id'],
            'quantity' => ['required', 'integer', 'between:1,2147483647'],
        ]);

        if (Branch::where('created_by', $tenantId)->where('status', 'active')
            ->whereIn('id', [$data['source_branch_id'], $data['destination_branch_id']])->count() !== 2) {
            throw ValidationException::withMessages(['source_branch_id' => 'Both branches must belong to your company and be active.']);
        }

        $batchExists = DB::table('inventory_batches')->join('products', 'products.id', '=', 'inventory_batches.product_id')
            ->where('inventory_batches.id', $data['inventory_batch_id'])
            ->where('products.created_by', $tenantId)->exists();
        if (! $batchExists) {
            throw ValidationException::withMessages(['inventory_batch_id' => 'The selected lot is unavailable.']);
        }

        $id = DB::table('inventory_transfer_drafts')->insertGetId($data + [
            'tenant_id' => $tenantId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['id' => $id, 'status' => 'draft'], 201);
    }

    private function tenantId(Request $request): int
    {
        abort_unless(config('advanced-inventory.transfer_drafts_enabled'), 404);
        abort_unless($request->user()->type === 'company' && ! $request->session()->has('impersonated_by'), 403);

        return $request->user()->id;
    }
}
