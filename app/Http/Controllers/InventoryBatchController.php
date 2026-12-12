<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventoryBatchController extends Controller
{
    public function index(int $product): JsonResponse
    {
        $productId = $this->productId($product);

        return response()->json(DB::table('inventory_batches')
            ->where('product_id', $productId)
            ->orderBy('id')
            ->paginate(25, ['id', 'lot_code', 'expires_on']));
    }

    public function store(Request $request, int $product): JsonResponse
    {
        $productId = $this->productId($product);
        $data = $request->validate([
            'lot_code' => ['required', 'string', 'max:64', 'regex:/\A[A-Za-z0-9][A-Za-z0-9_.-]*\z/'],
            'expires_on' => ['nullable', 'date_format:Y-m-d'],
        ]);
        $code = strtoupper($data['lot_code']);
        $expiry = $data['expires_on'] ?? null;
        $result = DB::transaction(function () use ($productId, $code, $expiry) {
            Product::query()->where('created_by', createdBy())->lockForUpdate()->findOrFail($productId);
            $batches = DB::table('inventory_batches')->where('product_id', $productId);
            $existing = (clone $batches)->where('lot_code', $code)->first(['id', 'lot_code', 'expires_on']);
            if ($existing) {
                abort_if($existing->expires_on !== $expiry, 409, 'This lot code already has a different expiry date.');

                return [$existing, 200];
            }
            $record = ['product_id' => $productId, 'lot_code' => $code, 'expires_on' => $expiry];
            $id = DB::table('inventory_batches')->insertGetId($record + ['created_at' => now(), 'updated_at' => now()]);

            return [['id' => $id, 'lot_code' => $code, 'expires_on' => $expiry], 201];
        });

        return response()->json($result[0], $result[1]);
    }

    private function productId(int $product): int
    {
        abort_unless(config('advanced-inventory.batches_enabled'), 404);

        return Product::query()->where('created_by', createdBy())->findOrFail($product)->id;
    }
}
