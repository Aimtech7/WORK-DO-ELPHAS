<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Storage;

class BackupArtifactVerifier
{
    public function status(CarbonImmutable $date, string $key): string
    {
        $disk = Storage::disk('local');
        $dateLabel = $date->utc()->toDateString();
        $artifact = "backup-monitor/{$dateLabel}.dump.age";
        $manifest = "backup-monitor/{$dateLabel}.manifest";

        if (! $disk->exists($manifest) || ! $disk->exists($artifact)) {
            return 'missing';
        }

        if (strlen($key) < 32 || $disk->size($manifest) > 256) {
            return 'invalid';
        }

        $contents = $disk->get($manifest);
        if (! preg_match('/\A([a-f0-9]{64})\n([a-f0-9]{64})\n?\z/', $contents ?? '', $parts)
            || ! hash_equals(hash_hmac('sha256', "{$dateLabel}\n{$parts[1]}", $key), $parts[2])) {
            return 'invalid';
        }

        $stream = $disk->readStream($artifact);
        if (! is_resource($stream)) {
            return 'invalid';
        }

        try {
            $hash = hash_init('sha256');
            if (hash_update_stream($hash, $stream) < 1) {
                return 'invalid';
            }

            return hash_equals($parts[1], hash_final($hash)) ? 'verified' : 'invalid';
        } finally {
            fclose($stream);
        }
    }
}
