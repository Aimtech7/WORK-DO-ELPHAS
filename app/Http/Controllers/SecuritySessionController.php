<?php

namespace App\Http\Controllers;

use App\Services\SecuritySessions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SecuritySessionController extends Controller
{
    public function index(Request $request, SecuritySessions $sessions): Response
    {
        abort_unless($sessions->enabled(), 404);
        abort_if($request->session()->has('impersonated_by'), 403);

        $userId = $request->user()->id;
        $currentId = $request->session()->getId();

        return Inertia::render('security/sessions', [
            'sessions' => $sessions->activeFor($userId)
                ->latest('last_activity')
                ->limit(50)
                ->get(['id', 'last_activity'])
                ->map(fn ($session) => [
                    'key' => $sessions->digest($session->id),
                    'last_active_at' => (int) $session->last_activity,
                    'current' => $session->id === $currentId,
                ]),
            'alerts' => $sessions->revocations()
                ->where('user_id', $userId)
                ->latest('revoked_at')
                ->limit(20)
                ->pluck('revoked_at'),
        ]);
    }

    public function destroy(Request $request, SecuritySessions $sessions): RedirectResponse
    {
        abort_unless($sessions->enabled(), 404);
        abort_if($request->session()->has('impersonated_by'), 403);

        $sessions->revokeOthers($request->user()->id, $request->session()->getId());

        return redirect()->route('security.sessions.index');
    }
}
