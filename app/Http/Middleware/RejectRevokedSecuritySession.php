<?php

namespace App\Http\Middleware;

use App\Services\SecuritySessions;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RejectRevokedSecuritySession
{
    public function __construct(private SecuritySessions $sessions) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($this->sessions->enabled() && $request->hasCookie(config('session.cookie'))
            && $this->sessions->revocations()->where('session_digest', $this->sessions->digest($request->session()->getId()))->exists()) {
            Auth::guard('web')->logoutCurrentDevice();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return $request->expectsJson()
                ? response()->json(['message' => __('This session was revoked.')], 401)
                : redirect()->route('login');
        }

        return $next($request);
    }
}
