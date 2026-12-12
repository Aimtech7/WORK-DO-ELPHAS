<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use App\Services\BackupArtifactVerifier;
use Carbon\CarbonImmutable;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('backup:verify-daily', function (BackupArtifactVerifier $verifier) {
    $key = config('backup-center.manifest_key');
    if (! config('backup-center.monitor_enabled') || ! is_string($key) || strlen($key) < 32) {
        $this->error('Backup verification is disabled or the manifest key is unavailable.');

        return 1;
    }

    $date = CarbonImmutable::now('UTC');
    try {
        $status = $verifier->status($date, $key);
    } catch (Throwable) {
        $status = 'unreadable';
    }

    if ($status !== 'verified') {
        Log::warning('Daily backup verification did not pass', ['utc_date' => $date->toDateString(), 'status' => $status]);
        $this->error("Daily backup artifact: {$status}");

        return 1;
    }
    $this->line("Daily backup artifact: {$status}");

    return 0;
})->purpose('Check the integrity of the daily encrypted backup artifact');

Artisan::command('backup:retention-plan', function () {
    $days = config('backup-center.retention_days');
    if ($days < 1 || $days > 3650) {
        $this->error('Backup retention must be between 1 and 3650 days.');

        return 1;
    }
    $cutoff = CarbonImmutable::now('UTC')->subDays($days)->toDateString();
    $files = collect(Storage::disk('local')->files('backup-monitor'));
    $dates = $files->filter(fn ($path) => preg_match('#\Abackup-monitor/\d{4}-\d{2}-\d{2}\.manifest\z#', $path))
        ->map(fn ($path) => basename($path, '.manifest'))
        ->filter(fn ($date) => $files->contains("backup-monitor/{$date}.dump.age"))
        ->sortDesc()
        ->values();

    $this->line("Dry run: complete pairs older than {$cutoff} UTC, excluding the newest pair.");
    foreach ($dates->skip(1)->filter(fn ($date) => strcmp($date, $cutoff) < 0) as $date) {
        $this->line($date);
    }

    return 0;
})->purpose('Report daily backup retention candidates without deleting artifacts');

if (config('backup-center.monitor_enabled') && config('backup-center.schedule_enabled')) {
    Schedule::command('backup:verify-daily')->dailyAt('06:00')->timezone('UTC')->withoutOverlapping();
}
