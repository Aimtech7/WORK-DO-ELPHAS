<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LoyaltyRule extends Model
{
    protected $fillable = [
        'created_by',
        'rule_name',
        'min_spent',
        'max_spent',
        'points',
        'status',
    ];

    protected $casts = [
        'min_spent' => 'decimal:2',
        'max_spent' => 'decimal:2',
        'points' => 'decimal:2',
        'status' => 'boolean',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(LoyaltyPointTransaction::class);
    }

    public function scopeForCompany($query, $userId = null)
    {
        return $query->where('created_by', $userId ?? createdBy());
    }

    public function scopeActive($query)
    {
        return $query->where('status', true);
    }
}

