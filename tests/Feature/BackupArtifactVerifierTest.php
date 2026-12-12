<?php

use App\Services\BackupArtifactVerifier;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

test('retention reports only old complete pairs and leaves every artifact intact', function () {
    $disk = Storage::fake('local');
    config(['backup-center.retention_days' => 30]);
    $old = CarbonImmutable::now('UTC')->subDays(60)->toDateString();
    $newest = CarbonImmutable::now('UTC')->subDays(40)->toDateString();
    foreach ([$old, $newest] as $date) {
        $disk->put("backup-monitor/{$date}.manifest", 'synthetic manifest');
        $disk->put("backup-monitor/{$date}.dump.age", 'synthetic artifact');
    }
    $disk->put('backup-monitor/2000-01-01.manifest', 'incomplete fixture');

    $this->artisan('backup:retention-plan')
        ->expectsOutput($old)
        ->doesntExpectOutput($newest)
        ->doesntExpectOutput('2000-01-01')
        ->assertExitCode(0);
    expect($disk->files('backup-monitor'))->toHaveCount(5);
});

test('a missing daily artifact returns failure and reports only date and status', function () {
    Storage::fake('local');
    Log::spy();
    config(['backup-center.monitor_enabled' => true, 'backup-center.manifest_key' => str_repeat('a', 32)]);

    $this->artisan('backup:verify-daily')->expectsOutput('Daily backup artifact: missing')->assertExitCode(1);
    Log::shouldHaveReceived('warning')->with('Daily backup verification did not pass', [
        'utc_date' => CarbonImmutable::now('UTC')->toDateString(),
        'status' => 'missing',
    ])->once();
});

test('daily backup verification accepts a current authenticated manifest and rejects tampering and replay', function () {
    $disk = Storage::fake('local');
    $date = CarbonImmutable::parse('2026-12-11T06:00:00Z');
    $key = str_repeat('k', 32);
    $dump = 'synthetic backup ciphertext fixture';
    $hash = hash('sha256', $dump);
    $signature = hash_hmac('sha256', "2026-12-11\n{$hash}", $key);
    $verifier = app(BackupArtifactVerifier::class);

    expect($verifier->status($date, $key))->toBe('missing');
    $disk->put('backup-monitor/2026-12-11.dump.age', $dump);
    $disk->put('backup-monitor/2026-12-11.manifest', "{$hash}\n{$signature}\n");
    expect($verifier->status($date, $key))->toBe('verified');
    expect($verifier->status($date, str_repeat('x', 32)))->toBe('invalid');

    $disk->put('backup-monitor/2026-12-12.dump.age', $dump);
    $disk->put('backup-monitor/2026-12-12.manifest', "{$hash}\n{$signature}\n");
    expect($verifier->status($date->addDay(), $key))->toBe('invalid');

    $disk->put('backup-monitor/2026-12-11.dump.age', 'modified fixture');
    expect($verifier->status($date, $key))->toBe('invalid');
});

test('backup verification command stays disabled without explicit configuration', function () {
    config(['backup-center.monitor_enabled' => false]);

    $this->artisan('backup:verify-daily')->assertExitCode(1);
});
