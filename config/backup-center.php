<?php

return [
    'monitor_enabled' => env('BACKUP_MONITOR_ENABLED', false),
    'manifest_key' => env('BACKUP_MANIFEST_KEY'),
    'schedule_enabled' => env('BACKUP_MONITOR_SCHEDULE_ENABLED', false),
    'retention_days' => (int) env('BACKUP_RETENTION_DAYS', 30),
];
