<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\Category;
use Carbon\Carbon;

class ProductExpirySeeder extends Seeder
{
    /**
     * Run the database seeds to populate realistic expiry dates
     * only for perishable categories ("Pet Food", "Food & Beverages", "Health & Beauty").
     */
    public function run(): void
    {
        $targetCategoryKeywords = [
            'pet',
            'food',
            'beverage',
            'health',
            'beauty',
            'grocery',
            'cosmetic',
            'snack',
            'pharmacy'
        ];

        // Retrieve products whose category matches any of the target keywords or product name has target perishable keywords
        $products = Product::with('category')->get();

        foreach ($products as $index => $product) {
            $categoryName = strtolower($product->category?->name ?? '');
            $productName = strtolower($product->name ?? '');

            $isPerishable = false;
            foreach ($targetCategoryKeywords as $keyword) {
                if (str_contains($categoryName, $keyword) || str_contains($productName, $keyword)) {
                    $isPerishable = true;
                    break;
                }
            }

            if ($isPerishable) {
                // Distribute realistic expiry dates across:
                // 1) Expired (yesterday to 15 days ago)
                // 2) Expiring soon within 7 days (today to +6 days)
                // 3) Normal healthy shelf-life (30 to 180 days in future)
                $remainder = $index % 3;

                if ($remainder === 0) {
                    // Expired (for demonstration of red Expired badge)
                    $expiryDate = Carbon::today()->subDays(rand(2, 20))->format('Y-m-d');
                } elseif ($remainder === 1) {
                    // Expiring soon within 7 days (for demonstration of yellow Expiring Soon badge)
                    $expiryDate = Carbon::today()->addDays(rand(1, 6))->format('Y-m-d');
                } else {
                    // Normal healthy expiry date (30-180 days in future)
                    $expiryDate = Carbon::today()->addDays(rand(30, 180))->format('Y-m-d');
                }

                $product->expiry_date = $expiryDate;
                $product->save();
            }
        }
    }
}

