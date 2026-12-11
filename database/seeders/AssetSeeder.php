<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Branch;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\File;

class AssetSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Ensure storage directory for assets exists
        $assetsStorageDir = storage_path('app/public/media/assets');
        if (!File::exists($assetsStorageDir)) {
            File::makeDirectory($assetsStorageDir, 0755, true, true);
        }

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

        foreach ($companies as $company) {
            // Ensure asset categories exist
            $categories = AssetCategory::where('created_by', $company->id)->get()->keyBy('name');
            if ($categories->isEmpty()) {
                $this->call(AssetCategorySeeder::class);
                $categories = AssetCategory::where('created_by', $company->id)->get()->keyBy('name');
            }

            // Ensure branches exist
            $branches = Branch::where('created_by', $company->id)->where('status', 'active')->get();
            if ($branches->isEmpty()) {
                $branches = Branch::where('created_by', $company->id)->get();
            }
            if ($branches->isEmpty()) {
                $branch = Branch::firstOrCreate(
                    ['created_by' => $company->id, 'name' => 'Main Branch'],
                    ['address' => '123 Main Street', 'phone' => '+1234567890', 'email' => 'main@company.com', 'status' => 'active']
                );
                $branches = collect([$branch]);
            }

            $assetTemplates = [
                [
                    'name' => 'Epson TM-T88VI Thermal Receipt Printer',
                    'category' => 'POS Hardware',
                    'image' => '/storage/media/assets/epson_printer.png',
                    'serial_number' => 'EPS-982312',
                    'purchase_price' => 279.99,
                    'purchase_date' => Carbon::now()->subMonths(10)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(14)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'High-speed thermal receipt printer installed at main checkout counter 1.',
                ],
                [
                    'name' => 'Honeywell Voyager 1200g Barcode Scanner',
                    'category' => 'POS Hardware',
                    'image' => '/storage/media/assets/honeywell_scanner.png',
                    'serial_number' => 'HW-441920',
                    'purchase_price' => 135.50,
                    'purchase_date' => Carbon::now()->subMonths(8)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(4)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Laser barcode scanner with hands-free presentation stand for fast cashier scanning.',
                ],
                [
                    'name' => 'APG Vasario Series Heavy Duty Cash Drawer',
                    'category' => 'POS Hardware',
                    'image' => '/storage/media/assets/cash_drawer.png',
                    'serial_number' => 'APG-781102',
                    'purchase_price' => 189.00,
                    'purchase_date' => Carbon::now()->subMonths(14)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(10)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Durable steel cash drawer connected to receipt printer interface with 5 bill / 8 coin till.',
                ],
                [
                    'name' => 'Zebra ZD421 Direct Thermal Barcode Printer',
                    'category' => 'POS Hardware',
                    'image' => '/storage/media/assets/epson_printer.png',
                    'serial_number' => 'ZBR-421099',
                    'purchase_price' => 349.00,
                    'purchase_date' => Carbon::now()->subMonths(18)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->subMonths(6)->format('Y-m-d'),
                    'status' => 'in_repair',
                    'description' => 'Thermal label and barcode printer for product tagging, currently sent for printhead replacement.',
                ],
                [
                    'name' => 'Dell Precision 3660 Tower Workstation',
                    'category' => 'IT Equipment',
                    'image' => '/storage/media/assets/dell_workstation.png',
                    'serial_number' => 'DLL-994821',
                    'purchase_price' => 1450.00,
                    'purchase_date' => Carbon::now()->subMonths(7)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(29)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Primary manager workstation for inventory auditing, accounts, and central server management.',
                ],
                [
                    'name' => 'Apple MacBook Pro 16" M3 Max',
                    'category' => 'IT Equipment',
                    'image' => '/storage/media/assets/macbook_pro.png',
                    'serial_number' => 'APL-MBP882',
                    'purchase_price' => 2899.00,
                    'purchase_date' => Carbon::now()->subMonths(5)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(7)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Executive laptop used for remote store monitoring, financial audits, and multi-branch management.',
                ],
                [
                    'name' => 'Samsung ViewFinity S8 4K UHD 32" Monitor',
                    'category' => 'IT Equipment',
                    'image' => '/storage/media/assets/samsung_monitor.png',
                    'serial_number' => 'SAM-324901',
                    'purchase_price' => 420.00,
                    'purchase_date' => Carbon::now()->subMonths(15)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->subMonths(3)->format('Y-m-d'),
                    'status' => 'damaged',
                    'description' => '32-inch IPS monitor with cracked panel caused during store relocation, awaiting insurance disposal.',
                ],
                [
                    'name' => 'Cisco Catalyst 1000 24-Port Gigabit Switch',
                    'category' => 'IT Equipment',
                    'image' => '/storage/media/assets/dell_workstation.png',
                    'serial_number' => 'CSC-24P-883',
                    'purchase_price' => 580.00,
                    'purchase_date' => Carbon::now()->subMonths(12)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(24)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Network switch connecting all POS terminals, CCTV network, and back-office workstations.',
                ],
                [
                    'name' => 'Herman Miller Aeron Ergonomic Office Chair',
                    'category' => 'Furniture & Fixtures',
                    'image' => '/storage/media/assets/ergonomic_chair.png',
                    'serial_number' => 'HM-CHAIR-01',
                    'purchase_price' => 1195.00,
                    'purchase_date' => Carbon::now()->subMonths(16)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(128)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Ergonomic mesh office chair with lumbar PostureFit support in manager cabin.',
                ],
                [
                    'name' => 'Steelcase Executive Workstation Desk',
                    'category' => 'Furniture & Fixtures',
                    'image' => '/storage/media/assets/executive_desk.png',
                    'serial_number' => 'STC-DSK-05',
                    'purchase_price' => 850.00,
                    'purchase_date' => Carbon::now()->subMonths(20)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(40)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Heavy duty modular wood and steel executive desk with integrated cable routing.',
                ],
                [
                    'name' => 'Daikin Inverter Split Air Conditioner 2.0 Ton',
                    'category' => 'Cooling & Appliances',
                    'image' => '/storage/media/assets/daikin_ac.png',
                    'serial_number' => 'DKN-AC-2041',
                    'purchase_price' => 920.00,
                    'purchase_date' => Carbon::now()->subMonths(11)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(49)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Split inverter AC unit mounted in retail sales hall for climate control.',
                ],
                [
                    'name' => 'Hikvision 4K Dome CCTV Security Camera',
                    'category' => 'Security & Surveillance',
                    'image' => '/storage/media/assets/cctv_camera.png',
                    'serial_number' => 'HKV-CAM-901',
                    'purchase_price' => 165.00,
                    'purchase_date' => Carbon::now()->subMonths(9)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(15)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Infrared night-vision security dome camera installed above the cashier checkout counters.',
                ],
                [
                    'name' => 'APC Smart-UPS 2200VA LCD Battery Backup',
                    'category' => 'Power & Backup',
                    'image' => '/storage/media/assets/apc_ups.png',
                    'serial_number' => 'APC-UPS-772',
                    'purchase_price' => 780.00,
                    'purchase_date' => Carbon::now()->subMonths(6)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(18)->format('Y-m-d'),
                    'status' => 'working',
                    'description' => 'Uninterruptible power supply protecting POS cash registers and servers from electrical outages.',
                ],
                [
                    'name' => 'Ford Transit Custom Delivery Cargo Van',
                    'category' => 'Vehicles & Logistics',
                    'image' => '/storage/media/assets/delivery_van.png',
                    'serial_number' => 'FRD-VAN-339',
                    'purchase_price' => 24500.00,
                    'purchase_date' => Carbon::now()->subMonths(22)->format('Y-m-d'),
                    'warranty_expiry' => Carbon::now()->addMonths(14)->format('Y-m-d'),
                    'status' => 'in_repair',
                    'description' => 'Commercial delivery van for inter-branch stock distribution and wholesale deliveries.',
                ],
            ];

            foreach ($assetTemplates as $index => $item) {
                $category = $categories->get($item['category']) ?? $categories->first();
                $branch = $branches[$index % $branches->count()];

                if ($category && $branch) {
                    Asset::firstOrCreate(
                        [
                            'created_by' => $company->id,
                            'name' => $item['name'],
                        ],
                        [
                            'asset_category_id' => $category->id,
                            'branch_id' => $branch->id,
                            'image' => $item['image'],
                            'serial_number' => $item['serial_number'],
                            'purchase_price' => $item['purchase_price'],
                            'purchase_date' => $item['purchase_date'],
                            'warranty_expiry' => $item['warranty_expiry'],
                            'status' => $item['status'],
                            'description' => $item['description'],
                        ]
                    );
                }
            }
        }
    }
}

