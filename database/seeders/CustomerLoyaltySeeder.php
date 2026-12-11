<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Customer;
use App\Models\Sale;
use App\Models\LoyaltyRule;
use App\Models\LoyaltyPointTransaction;
use App\Models\Setting;
use Carbon\Carbon;

class CustomerLoyaltySeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds dummy data ONLY for the company user (company@example.com).
     */
    public function run(): void
    {
        // 1. Target ONLY the company with email company@example.com
        $company = User::where('email', 'company@example.com')->first();

        if (!$company) {
            return;
        }

        $companyId = $company->id;

        // 2. Seed Loyalty Settings for company@example.com
        $this->seedLoyaltySettings($companyId);

        // 3. Seed Loyalty Rules for company@example.com
        $rules = $this->seedLoyaltyRules($companyId);

        // 4. Seed 100% mathematically accurate transaction history for ALL customers under company@example.com
        $this->seedAllCustomersLoyaltyData($companyId, $rules);
    }

    /**
     * Seed company-level Loyalty Settings.
     */
    private function seedLoyaltySettings(int $companyId): void
    {
        $settings = [
            'loyalty_enabled' => '1',
            'loyalty_points_conversion' => '100',
            'loyalty_discount_amount' => '5.00',
            'loyalty_min_points_to_redeem' => '10',
        ];

        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(
                ['user_id' => $companyId, 'key' => $key],
                ['value' => (string) $value]
            );
        }
    }

    /**
     * Seed realistic Loyalty Rules for company@example.com.
     *
     * @return array<int, LoyaltyRule>
     */
    private function seedLoyaltyRules(int $companyId): array
    {
        $rulesData = [
            [
                'rule_name' => 'Bronze Tier (Spend $20 - $50)',
                'min_spent' => 20.00,
                'max_spent' => 50.00,
                'points' => 10.00,
                'status' => true,
            ],
            [
                'rule_name' => 'Silver Tier (Spend $50.01 - $100)',
                'min_spent' => 50.01,
                'max_spent' => 100.00,
                'points' => 25.00,
                'status' => true,
            ],
            [
                'rule_name' => 'Gold Tier (Spend $100.01 - $250)',
                'min_spent' => 100.01,
                'max_spent' => 250.00,
                'points' => 60.00,
                'status' => true,
            ],
            [
                'rule_name' => 'Platinum VIP (Spend $250.01 - $500)',
                'min_spent' => 250.01,
                'max_spent' => 500.00,
                'points' => 150.00,
                'status' => true,
            ],
            [
                'rule_name' => 'Diamond Elite (Spend $500.01 - $2000)',
                'min_spent' => 500.01,
                'max_spent' => 2000.00,
                'points' => 300.00,
                'status' => true,
            ],
            [
                'rule_name' => 'Seasonal Holiday Promo (Inactive)',
                'min_spent' => 150.00,
                'max_spent' => 1000.00,
                'points' => 200.00,
                'status' => false,
            ],
        ];

        $createdRules = [];
        foreach ($rulesData as $data) {
            $rule = LoyaltyRule::updateOrCreate(
                ['created_by' => $companyId, 'rule_name' => $data['rule_name']],
                $data
            );
            $createdRules[] = $rule;
        }

        return $createdRules;
    }

    /**
     * Seed transaction history and accurate point balances for EVERY customer under company@example.com.
     *
     * @param array<int, LoyaltyRule> $rules
     */
    private function seedAllCustomersLoyaltyData(int $companyId, array $rules): void
    {
        $customers = Customer::where('created_by', $companyId)->get();

        if ($customers->isEmpty()) {
            return;
        }

        $sales = Sale::where('created_by', $companyId)->latest()->get();
        $activeRules = array_values(array_filter($rules, fn($r) => (bool) $r->status));

        // Curated scenario plans for the standard customers
        $customerPlans = [
            // Customer 1: John Doe (Frequent VIP - 8 transactions across 25 days)
            0 => [
                'max_rewards_count' => 10,
                'transactions' => [
                    ['days_ago' => 24, 'hours' => 10, 'minutes' => 15, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 20, 'hours' => 14, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 3, 'points' => 150.00],
                    ['days_ago' => 16, 'hours' => 11, 'minutes' => 20, 'type' => 'redeemed', 'points' => -40.00, 'discount' => 2.00],
                    ['days_ago' => 12, 'hours' => 16, 'minutes' => 45, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 9,  'hours' => 9,  'minutes' => 10, 'type' => 'refunded', 'points' => -25.00],
                    ['days_ago' => 6,  'hours' => 15, 'minutes' => 5,  'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 3,  'hours' => 13, 'minutes' => 40, 'type' => 'redeemed', 'points' => -50.00, 'discount' => 2.50],
                    ['days_ago' => 1,  'hours' => 11, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                ],
            ],

            // Customer 2: Jane Smith (Consistent Buyer - 5 transactions)
            1 => [
                'max_rewards_count' => 8,
                'transactions' => [
                    ['days_ago' => 20, 'hours' => 11, 'minutes' => 10, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 15, 'hours' => 16, 'minutes' => 20, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 10, 'hours' => 14, 'minutes' => 15, 'type' => 'redeemed', 'points' => -20.00, 'discount' => 1.00],
                    ['days_ago' => 5,  'hours' => 10, 'minutes' => 45, 'type' => 'earned', 'rule_idx' => 0, 'points' => 10.00],
                    ['days_ago' => 1,  'hours' => 15, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                ],
            ],

            // Customer 3: Bob Johnson (Diamond High Spender - 4 transactions)
            2 => [
                'max_rewards_count' => 15,
                'transactions' => [
                    ['days_ago' => 22, 'hours' => 12, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 4, 'points' => 300.00],
                    ['days_ago' => 14, 'hours' => 15, 'minutes' => 30, 'type' => 'redeemed', 'points' => -100.00, 'discount' => 5.00],
                    ['days_ago' => 8,  'hours' => 11, 'minutes' => 15, 'type' => 'earned', 'rule_idx' => 3, 'points' => 150.00],
                    ['days_ago' => 2,  'hours' => 14, 'minutes' => 0,  'type' => 'redeemed', 'points' => -50.00, 'discount' => 2.50],
                ],
            ],

            // Customer 4: Alice Brown (Returned Order & Re-earned - 4 transactions)
            3 => [
                'max_rewards_count' => 6,
                'transactions' => [
                    ['days_ago' => 16, 'hours' => 10, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 11, 'hours' => 11, 'minutes' => 0,  'type' => 'refunded', 'points' => -60.00],
                    ['days_ago' => 7,  'hours' => 14, 'minutes' => 25, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 2,  'hours' => 16, 'minutes' => 10, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                ],
            ],

            // Customer 5: Mike Wilson (Platinum Member - 5 transactions)
            4 => [
                'max_rewards_count' => 12,
                'transactions' => [
                    ['days_ago' => 18, 'hours' => 9,  'minutes' => 45, 'type' => 'earned', 'rule_idx' => 3, 'points' => 150.00],
                    ['days_ago' => 13, 'hours' => 16, 'minutes' => 10, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 8,  'hours' => 12, 'minutes' => 30, 'type' => 'redeemed', 'points' => -30.00, 'discount' => 1.50],
                    ['days_ago' => 4,  'hours' => 15, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 1,  'hours' => 11, 'minutes' => 20, 'type' => 'redeemed', 'points' => -25.00, 'discount' => 1.25],
                ],
            ],

            // Customer 6: Emily Davis (Long-time Loyal Customer - 6 transactions)
            5 => [
                'max_rewards_count' => 10,
                'transactions' => [
                    ['days_ago' => 23, 'hours' => 10, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 17, 'hours' => 14, 'minutes' => 15, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 12, 'hours' => 11, 'minutes' => 45, 'type' => 'redeemed', 'points' => -20.00, 'discount' => 1.00],
                    ['days_ago' => 7,  'hours' => 16, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 3, 'points' => 150.00],
                    ['days_ago' => 3,  'hours' => 13, 'minutes' => 10, 'type' => 'redeemed', 'points' => -40.00, 'discount' => 2.00],
                    ['days_ago' => 1,  'hours' => 10, 'minutes' => 15, 'type' => 'earned', 'rule_idx' => 0, 'points' => 10.00],
                ],
            ],

            // Customer 7: Chris Martinez (Occasional Shopper - 4 transactions)
            6 => [
                'max_rewards_count' => 8,
                'transactions' => [
                    ['days_ago' => 17, 'hours' => 12, 'minutes' => 20, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 11, 'hours' => 15, 'minutes' => 40, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 5,  'hours' => 14, 'minutes' => 0,  'type' => 'redeemed', 'points' => -25.00, 'discount' => 1.25],
                    ['days_ago' => 2,  'hours' => 11, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 0, 'points' => 10.00],
                ],
            ],

            // Customer 8: Sarah Taylor (Active Member with Return - 4 transactions)
            7 => [
                'max_rewards_count' => 6,
                'transactions' => [
                    ['days_ago' => 19, 'hours' => 10, 'minutes' => 15, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 13, 'hours' => 16, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 6,  'hours' => 13, 'minutes' => 20, 'type' => 'redeemed', 'points' => -20.00, 'discount' => 1.00],
                    ['days_ago' => 2,  'hours' => 15, 'minutes' => 45, 'type' => 'refunded', 'points' => -25.00],
                ],
            ],

            // Customer 9: David Anderson (Wholesale Bulk Buyer - 5 transactions)
            8 => [
                'max_rewards_count' => 20,
                'transactions' => [
                    ['days_ago' => 22, 'hours' => 9,  'minutes' => 30, 'type' => 'earned', 'rule_idx' => 4, 'points' => 300.00],
                    ['days_ago' => 16, 'hours' => 14, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 3, 'points' => 150.00],
                    ['days_ago' => 10, 'hours' => 11, 'minutes' => 15, 'type' => 'redeemed', 'points' => -100.00, 'discount' => 5.00],
                    ['days_ago' => 5,  'hours' => 15, 'minutes' => 50, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 1,  'hours' => 12, 'minutes' => 10, 'type' => 'redeemed', 'points' => -50.00, 'discount' => 2.50],
                ],
            ],

            // Customer 10: Laura Thomas (New Active Customer - 4 transactions)
            9 => [
                'max_rewards_count' => 8,
                'transactions' => [
                    ['days_ago' => 15, 'hours' => 11, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 0, 'points' => 10.00],
                    ['days_ago' => 9,  'hours' => 14, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 4,  'hours' => 16, 'minutes' => 15, 'type' => 'redeemed', 'points' => -15.00, 'discount' => 0.75],
                    ['days_ago' => 1,  'hours' => 10, 'minutes' => 40, 'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                ],
            ],
        ];

        // Process EVERY customer under company@example.com
        foreach ($customers as $index => $customer) {
            $plan = $customerPlans[$index] ?? [
                'max_rewards_count' => 10,
                'transactions' => [
                    ['days_ago' => 12, 'hours' => 11, 'minutes' => 0,  'type' => 'earned', 'rule_idx' => 1, 'points' => 25.00],
                    ['days_ago' => 6,  'hours' => 14, 'minutes' => 30, 'type' => 'earned', 'rule_idx' => 2, 'points' => 60.00],
                    ['days_ago' => 1,  'hours' => 16, 'minutes' => 15, 'type' => 'redeemed', 'points' => -20.00, 'discount' => 1.00],
                ],
            ];

            $this->seedSingleCustomerScenario(
                companyId: $companyId,
                customer: $customer,
                sales: $sales,
                activeRules: $activeRules,
                maxRewardsCount: $plan['max_rewards_count'],
                transactionsPlan: $plan['transactions']
            );
        }
    }

    /**
     * Seed a scenario of chronological transactions for a single customer with 100% calculation accuracy.
     */
    private function seedSingleCustomerScenario(
        int $companyId,
        Customer $customer,
        $sales,
        array $activeRules,
        int $maxRewardsCount,
        array $transactionsPlan
    ): void {
        // Clear any old transactions for this customer for clean idempotent seeding
        LoyaltyPointTransaction::where('customer_id', $customer->id)->delete();

        // Sort plan strictly chronologically (oldest to newest) to maintain exact running balance
        usort($transactionsPlan, fn($a, $b) => ($b['days_ago'] <=> $a['days_ago']));

        $currentBalance = 0.00;
        $rewardCount = 0;
        $now = Carbon::now();

        foreach ($transactionsPlan as $i => $item) {
            $createdAt = $now->copy()
                ->subDays($item['days_ago'])
                ->setHour($item['hours'] ?? 12)
                ->setMinute($item['minutes'] ?? 0)
                ->setSecond(0);

            $points = (float) $item['points'];

            if ($item['type'] === 'earned') {
                $currentBalance += $points;
                $rewardCount++;
            } elseif ($item['type'] === 'redeemed') {
                $currentBalance = max(0.00, $currentBalance - abs($points));
            } elseif ($item['type'] === 'refunded') {
                $currentBalance = max(0.00, $currentBalance - abs($points));
                if ($rewardCount > 0) {
                    $rewardCount--;
                }
            }

            // Pick a matching sale if available
            $sale = $sales->isNotEmpty() ? $sales->get(($customer->id * 5 + $i) % $sales->count()) : null;
            $saleNumber = $sale ? ($sale->sale_number ?? '#SALE-' . $sale->id) : '#SALE-' . (1000 + $customer->id * 10 + $i);

            // Pick rule if applicable
            $rule = null;
            if ($item['type'] === 'earned' && isset($item['rule_idx']) && isset($activeRules[$item['rule_idx']])) {
                $rule = $activeRules[$item['rule_idx']];
            }

            // Generate accurate, human-readable notes
            if ($item['type'] === 'earned') {
                $note = "Earned from Sale {$saleNumber} (Rule: " . ($rule ? $rule->rule_name : 'Loyalty Tier') . ")";
            } elseif ($item['type'] === 'redeemed') {
                $discount = $item['discount'] ?? round(abs($points) * 0.05, 2);
                $note = "Redeemed " . abs($points) . " points for $" . number_format($discount, 2) . " discount on Sale {$saleNumber}";
            } else {
                $returnNum = 'SR-' . str_pad($i + 1, 3, '0', STR_PAD_LEFT);
                $note = "Reversed earned points on approved Return #{$returnNum} for Sale {$saleNumber}";
            }

            LoyaltyPointTransaction::create([
                'created_by' => $companyId,
                'customer_id' => $customer->id,
                'sale_id' => $sale?->id,
                'loyalty_rule_id' => $rule?->id,
                'type' => $item['type'],
                'points' => $points,
                'balance_after' => $currentBalance,
                'notes' => $note,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            // Update sale with loyalty fields if sale is linked
            if ($sale) {
                if ($item['type'] === 'earned') {
                    $sale->loyalty_points_earned = $points;
                    $sale->loyalty_rule_id = $rule?->id;
                    $sale->save();
                } elseif ($item['type'] === 'redeemed') {
                    $discount = $item['discount'] ?? round(abs($points) * 0.05, 2);
                    $sale->loyalty_points_redeemed = abs($points);
                    $sale->loyalty_discount_amount = $discount;
                    $sale->save();
                }
            }
        }

        // Ensure max_rewards_count is a valid positive integer that accommodates the reward count
        $finalMaxRewards = max($maxRewardsCount, $rewardCount, 5);

        // Update the customer record with 100% accurate final values
        $customer->update([
            'max_rewards_count' => $finalMaxRewards,
            'reward_count' => $rewardCount,
            'loyalty_points_balance' => $currentBalance,
        ]);
    }
}
