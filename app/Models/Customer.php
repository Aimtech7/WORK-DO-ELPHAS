<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $fillable = [
        'created_by', 'name', 'email', 'phone', 'date_of_birth', 'gender',
        'billing_address', 'billing_city', 'billing_state', 'billing_postal_code', 'billing_country',
        'shipping_address', 'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country',
        'same_as_billing', 'status', 'notes',
        'max_rewards_count', 'reward_count', 'loyalty_points_balance'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'same_as_billing' => 'boolean',
        'max_rewards_count' => 'integer',
        'reward_count' => 'integer',
        'loyalty_points_balance' => 'decimal:2',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class);
    }

    public function loyaltyTransactions(): HasMany
    {
        return $this->hasMany(LoyaltyPointTransaction::class)->orderBy('created_at', 'desc');
    }

    public function scopeForUser($query, $userId)
    {
        return $query->where('created_by', $userId);
    }

    public function getFullBillingAddressAttribute(): string
    {
        $parts = array_filter([
            $this->billing_address,
            $this->billing_city,
            $this->billing_state,
            $this->billing_postal_code,
            $this->billing_country
        ]);
        
        return implode(', ', $parts);
    }

    public function getFullShippingAddressAttribute(): string
    {
        if ($this->same_as_billing) {
            return $this->getFullBillingAddressAttribute();
        }
        
        $parts = array_filter([
            $this->shipping_address,
            $this->shipping_city,
            $this->shipping_state,
            $this->shipping_postal_code,
            $this->shipping_country
        ]);
        
        return implode(', ', $parts);
    }
}