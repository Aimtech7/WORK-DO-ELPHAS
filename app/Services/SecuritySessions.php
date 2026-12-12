<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SecuritySessions
{
    public function enabled(): bool
    {
        return config('security-center.sessions_enabled')
            && config('session.driver') === 'database'
            && in_array(config('session.connection'), [null, config('database.default')], true);
    }

    public function activeFor(int $userId): Builder
    {
        return DB::table(config('session.table'))
            ->where('user_id', $userId)
            ->where('last_activity', '>=', now()->subMinutes((int) config('session.lifetime'))->timestamp);
    }

    public function revocations(): Builder
    {
        return DB::table('security_session_revocations');
    }

    public function digest(string $sessionId): string
    {
        return hash_hmac('sha256', $sessionId, config('app.key'));
    }

    public function revokeOthers(int $userId, string $currentId): int
    {
        return DB::transaction(function () use ($userId, $currentId) {
            $sessions = $this->activeFor($userId)->where('id', '<>', $currentId);
            $ids = (clone $sessions)->lockForUpdate()->pluck('id');

            if ($ids->isEmpty()) {
                return 0;
            }

            $revokedAt = now();
            $records = $ids->map(fn (string $id) => [
                'session_digest' => $this->digest($id),
                'user_id' => $userId,
                'revoked_at' => $revokedAt,
            ])->all();

            $this->revocations()->upsert($records, ['session_digest'], ['revoked_at']);
            User::whereKey($userId)->update(['remember_token' => Str::random(60)]);

            return $sessions->whereIn('id', $ids)->delete();
        });
    }
}
