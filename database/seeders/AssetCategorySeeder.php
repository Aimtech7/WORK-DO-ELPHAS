<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AssetCategory;
use App\Models\User;

class AssetCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $companies = User::where('type', 'company')->get();

        if ($companies->isEmpty()) {
            $company = User::where('email', 'company@example.com')->first();
            if ($company) {
                $companies = collect([$company]);
            }
        }

        if ($companies->isEmpty()) {
            return;
        }

        $categories = [
            [
                'name' => 'POS Hardware',
                'description' => 'Point of sale terminals, barcode scanners, receipt printers, and cash drawers',
                'status' => 'active',
            ],
            [
                'name' => 'IT Equipment',
                'description' => 'Laptops, desktop workstations, networking routers, monitors, and servers',
                'status' => 'active',
            ],
            [
                'name' => 'Furniture & Fixtures',
                'description' => 'Ergonomic office chairs, executive desks, checkout counters, and storage racks',
                'status' => 'active',
            ],
            [
                'name' => 'Cooling & Appliances',
                'description' => 'Air conditioning units, refrigerators, water dispensers, and microwave ovens',
                'status' => 'active',
            ],
            [
                'name' => 'Security & Surveillance',
                'description' => 'CCTV cameras, biometric attendance scanners, and security alarms',
                'status' => 'active',
            ],
            [
                'name' => 'Power & Backup',
                'description' => 'Uninterruptible power supplies (UPS), voltage stabilizers, and power generators',
                'status' => 'active',
            ],
            [
                'name' => 'Vehicles & Logistics',
                'description' => 'Delivery vans, transport vehicles, hand trucks, and cargo dollies',
                'status' => 'inactive',
            ],
            [
                'name' => 'Tools & Maintenance',
                'description' => 'Toolkit sets, repair equipment, inspection tools, and ladders',
                'status' => 'active',
            ],
        ];

        foreach ($companies as $company) {
            foreach ($categories as $cat) {
                AssetCategory::firstOrCreate(
                    [
                        'created_by' => $company->id,
                        'name' => $cat['name'],
                    ],
                    [
                        'description' => $cat['description'],
                        'status' => $cat['status'],
                    ]
                );
            }
        }
    }
}

