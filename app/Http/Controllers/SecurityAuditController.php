<?php

namespace App\Http\Controllers;

use App\Models\LoginHistory;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class SecurityAuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->events($request), 200, ['Cache-Control' => 'no-store, private']);
    }

    public function dashboard(Request $request): Response
    {
        $response = Inertia::render('security/audit', ['events' => $this->events($request)])->toResponse($request);
        $response->headers->set('Cache-Control', 'no-store, private');

        return $response;
    }

    private function events(Request $request): LengthAwarePaginator
    {
        $actor = $request->user();
        abort_if($actor->isSuperAdmin(), 403);

        $tenantId = $actor->type === 'company' ? $actor->id : $actor->created_by;
        abort_unless(
            $tenantId && User::whereKey($tenantId)->where('type', 'company')->exists(),
            403
        );

        return LoginHistory::query()
            ->where('created_by', $tenantId)
            ->whereHas('user', fn ($user) => $user->where(fn ($member) => $member
                ->whereKey($tenantId)
                ->orWhere(fn ($staff) => $staff
                    ->where('created_by', $tenantId)
                    ->whereNotIn('type', ['company', 'superadmin', 'super admin']))))
            ->orderByDesc('id')
            ->paginate(25, ['id', 'user_id', 'created_at'])
            ->through(fn (LoginHistory $record): array => [
                'id' => $record->id,
                'event' => 'sign_in',
                'actor_id' => $record->user_id,
                'occurred_at' => $record->created_at?->toISOString(),
            ]);
    }
}
