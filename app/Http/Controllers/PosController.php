<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Customer;
use App\Models\CashRegister;
use App\Models\Branch;
use App\Models\Category;
use App\Models\Brand;
use App\Models\PosSession;
use App\Models\PosCart;
use App\Models\SaleItem;
use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\PurchaseReturn;
use App\Models\Expense;
use App\Models\LoyaltyRule;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PosController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        
        // Get all cash registers for user
        $cashRegisters = CashRegister::where('created_by', createdBy())
            ->where('status', 'active')
            ->with('branch')
            ->get(); 

        // Get active POS session if exists
        $activeSession = PosSession::where('user_id', $user->id)
            ->where('status', 'active')
            ->with(['cashRegister.branch'])
            ->first();

        // Get active cart and held carts for this session (if session exists)
        $activeCart = null;
        $heldCarts = [];
        if ($activeSession) {
            $activeCart = PosCart::forSession($activeSession->id)
                ->forCompany(createdBy())
                ->active()
                ->with([
                    'items.product.taxes',
                    'items.product.category',
                    'items.product.brand',
                    'items.product.unit',
                    'customer',
                ])
                ->first();

            $heldCarts = PosCart::forSession($activeSession->id)
                ->forCompany(createdBy())
                ->where('status', 'hold')
                ->with([
                    'items.product.taxes',
                    'items.product.category',
                    'items.product.brand',
                    'items.product.unit',
                    'customer',
                ])
                ->orderBy('updated_at', 'desc')
                ->get();
        }

        // Get products with company filtering
        $query = Product::where('created_by', createdBy())
            ->where('status', 'active')
            ->where('stock_quantity', '>', 0)
            ->with(['category', 'brand', 'unit', 'taxes']);

        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // Category filter
        if ($request->has('category_id') && $request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        // Brand filter
        if ($request->has('brand_id') && $request->brand_id) {
            $query->where('brand_id', $request->brand_id);
        }

        $perPage = 20;
        $loadMoreStep = 10;
        $limit = max($perPage, (int) $request->get('limit', $perPage));
        $productsTotal = (clone $query)->count();
        $products = $query->limit($limit)->get();

        // Get filters data
        $categories = Category::where('created_by', createdBy())
            ->where('status', 'active')
            ->get(['id', 'name', 'image']);
        
        $brands = Brand::where('created_by', createdBy())
            ->where('status', 'active')
            ->get(['id', 'name']);

        // Get customers for search
        $customers = Customer::where('created_by', createdBy())
            ->where('status', 'active')
            ->get(['id', 'name', 'email', 'phone', 'max_rewards_count', 'reward_count', 'loyalty_points_balance']);

        // Quick picks: top 8 most sold products (by total qty sold) — show regardless of stock
        $topProductIds = SaleItem::whereHas('sale', function ($q) {
                $q->where('created_by', createdBy())->where('status', 'completed');
            })
            ->selectRaw('product_id, SUM(quantity) as total_sold')
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->pluck('product_id');

        $quickPickProducts = Product::where('created_by', createdBy())
            ->where('status', 'active')
            ->whereIn('id', $topProductIds)
            ->with(['category', 'brand', 'unit', 'taxes'])
            ->get()
            ->sortBy(fn($p) => array_search($p->id, $topProductIds->toArray()))
            ->values();
        
        return Inertia::render('pos/index', [
            'cashRegisters'      => $cashRegisters,
            'activeSession'      => $activeSession,
            'activeCart'         => $activeCart,
            'heldCarts'          => $heldCarts,
            'products'           => $products,
            'productsTotal'      => $productsTotal,
            'categories'         => $categories,
            'brands'             => $brands,
            'customers'          => $customers,
            'filters'            => $request->all(['search', 'category_id', 'brand_id', 'limit']),
            'perPage'            => $perPage,
            'loadMoreStep'       => $loadMoreStep,
            'quickPickProducts'  => $quickPickProducts,
            'loyaltyRules'       => LoyaltyRule::where('created_by', createdBy())->where('status', true)->get(),
            'loyaltySettings'    => [
                'enabled'              => getSetting('loyalty_enabled') !== '0',
                'points_conversion'    => (float) getSetting('loyalty_points_conversion', 100),
                'discount_amount'      => (float) getSetting('loyalty_discount_amount', 5),
                'min_points_to_redeem' => (float) getSetting('loyalty_min_points_to_redeem', 0),
            ],
        ]);
    }

    public function getProducts(Request $request)
    {
        // This method is kept for backward compatibility but should use Inertia
        $query = Product::where('created_by', createdBy())
            ->where('status', 'active')
            ->where('stock_quantity', '>', 0)
            ->with(['category', 'brand', 'unit', 'taxes']);

        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");

                // PRD-prefixed ID barcode (barcodeField === 'id')
                if (preg_match('/^PRD(\d+)$/i', $search, $m)) {
                    $q->orWhere('id', (int) $m[1]);
                }
            });
        }

        // Category filter
        if ($request->has('category_id') && $request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        // Brand filter
        if ($request->has('brand_id') && $request->brand_id) {
            $query->where('brand_id', $request->brand_id);
        }

        $products = $query->get();

        return response()->json($products);
    }

    public function getCustomers(Request $request)
    {
        // Ensure company filtering for customers
        $query = Customer::where('created_by', createdBy())->where('status', 'active');

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $customers = $query->limit(10)->get();

        return response()->json($customers);
    }

    public function getFilters()
    {
        // Ensure company filtering for filters
        $categories = Category::where('created_by', createdBy())
            ->where('status', 'active')
            ->get(['id', 'name']);
        
        $brands = Brand::where('created_by', createdBy())
            ->where('status', 'active')
            ->get(['id', 'name']);

        return response()->json([
            'categories' => $categories,
            'brands' => $brands,
        ]);
    }

    public function getTodaySummary(Request $request)
    {
        $user = $request->user();
        $isSuperAdmin = $user && ($user->type === 'superadmin' || $user->type === 'super admin');
        if ($isSuperAdmin) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $canViewCustomers = $user && ($user->can('view-customers') || $user->can('view-customer') || $user->type === 'company');
        $canViewProducts = $user && ($user->can('view-products') || $user->can('view-product') || $user->type === 'company');
        $canViewSales = $user && ($user->can('view-sales') || $user->can('view-sale') || $user->type === 'company');
        $canViewPurchases = $user && ($user->can('view-purchases') || $user->can('view-purchase') || $user->type === 'company');

        if (!$canViewCustomers && !$canViewProducts && !$canViewSales && !$canViewPurchases) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $createdBy = createdBy();
        $today = $request->get('date', now()->format('Y-m-d'));
        $isDemo = function_exists('IsDemo') && IsDemo();

        // --- 1. SALES SUMMARY ---
        $salesCount = 0;
        $salesSubtotal = 0;
        $salesDiscount = 0;
        $salesTax = 0;
        $salesTotal = 0;
        $saleIds = collect();
        $taxableSalesAmount = 0;
        $itemsSold = 0;
        $salesReturns = 0;
        $grossSales = 0;
        $netSales = 0;
        $avgSale = 0;

        if ($canViewSales) {
            $salesQuery = Sale::where('created_by', $createdBy)
                ->where('status', 'completed');

            if (!$isDemo) {
                $salesQuery->whereDate('sale_date', $today);
            }

            $salesCount = (int) (clone $salesQuery)->count();
            $salesSubtotal = (float) (clone $salesQuery)->sum('subtotal');
            $salesDiscount = (float) (clone $salesQuery)->sum('discount_amount');
            $salesTax = (float) (clone $salesQuery)->sum('tax_amount');
            $salesTotal = (float) (clone $salesQuery)->sum('total_amount');

            $saleIds = (clone $salesQuery)->pluck('id');

            $taxableSalesAmount = (float) SaleItem::whereIn('sale_id', $saleIds)
                ->where(function ($q) {
                    $q->where('tax_rate', '>', 0)
                      ->orWhere('tax_amount', '>', 0);
                })
                ->sum(DB::raw('quantity * unit_price'));

            if ($taxableSalesAmount > 0 && $salesDiscount > 0) {
                $taxableSalesAmount = max(0, $taxableSalesAmount - $salesDiscount);
            } elseif ($taxableSalesAmount == 0 && $salesTax > 0) {
                $taxableSalesAmount = max(0, $salesSubtotal - $salesDiscount);
            }

            $itemsSold = (int) SaleItem::whereIn('sale_id', $saleIds)->sum('quantity');

            $salesReturnsQuery = SaleReturn::where('created_by', $createdBy);
            if (!$isDemo) {
                $salesReturnsQuery->whereDate('return_date', $today);
            }
            $salesReturns = (float) $salesReturnsQuery->sum('total_amount');

            $grossSales = $salesSubtotal;
            $netSales = max(0, $grossSales - $salesDiscount - $salesReturns);
            $avgSale = $salesCount > 0 ? ($salesTotal / $salesCount) : 0;
        }

        // --- 2. PURCHASE SUMMARY ---
        $purchaseCount = 0;
        $purchaseTotal = 0;
        $itemsPurchased = 0;
        $grossPurchase = 0;
        $purchaseTax = 0;
        $taxablePurchaseAmount = 0;
        $purchaseReturns = 0;
        $netPurchase = 0;
        $avgPurchase = 0;

        if ($canViewPurchases) {
            $purchasesQuery = Purchase::where('created_by', $createdBy);
            if (!$isDemo) {
                $purchasesQuery->whereDate('purchase_date', $today);
            }

            $purchaseIds = (clone $purchasesQuery)->pluck('id');
            $purchaseCount = (int) (clone $purchasesQuery)->count();
            $purchaseTotal = (float) (clone $purchasesQuery)->sum('total_amount');

            $purchaseItems = PurchaseItem::whereIn('purchase_id', $purchaseIds);
            $itemsPurchased = (int) (clone $purchaseItems)->sum('quantity');
            $grossPurchase = (float) (clone $purchaseItems)->sum(DB::raw('quantity * unit_price'));
            $purchaseTax = (float) (clone $purchaseItems)->sum('tax_amount');

            $taxablePurchaseAmount = (float) PurchaseItem::whereIn('purchase_id', $purchaseIds)
                ->where('tax_amount', '>', 0)
                ->sum(DB::raw('quantity * unit_price'));

            if ($taxablePurchaseAmount == 0 && $purchaseTax > 0) {
                $taxablePurchaseAmount = $grossPurchase;
            }

            $purchaseReturnsQuery = PurchaseReturn::where('created_by', $createdBy);
            if (!$isDemo) {
                $purchaseReturnsQuery->whereDate('return_date', $today);
            }
            $purchaseReturns = (float) $purchaseReturnsQuery->sum('grand_total');

            $netPurchase = max(0, $grossPurchase - $purchaseReturns);
            $avgPurchase = $purchaseCount > 0 ? ($purchaseTotal / $purchaseCount) : 0;
        }

        // --- 3. PROFIT ---
        $cogs = 0;
        $grossProfitAmount = 0;
        $grossProfitPercent = 0;
        $netProfitAmount = 0;
        $netProfitPercent = 0;

        if ($canViewSales && $canViewPurchases) {
            if ($saleIds->isEmpty()) {
                $salesQueryForIds = Sale::where('created_by', $createdBy)
                    ->where('status', 'completed');
                if (!$isDemo) {
                    $salesQueryForIds->whereDate('sale_date', $today);
                }
                $saleIds = $salesQueryForIds->pluck('id');
            }

            $cogs = (float) SaleItem::whereIn('sale_id', $saleIds)
                ->join('products', 'sale_items.product_id', '=', 'products.id')
                ->sum(DB::raw('sale_items.quantity * products.purchase_price'));

            $grossProfitAmount = $netSales - $cogs;
            $grossProfitPercent = $netSales > 0 ? ($grossProfitAmount / $netSales) * 100 : 0;

            $expensesQuery = Expense::where('created_by', $createdBy)
                ->where('status', 'approved');
            if (!$isDemo) {
                $expensesQuery->whereDate('expense_date', $today);
            }
            $expensesToday = (float) $expensesQuery->sum('amount');

            $netProfitAmount = $grossProfitAmount - $expensesToday;
            $netProfitPercent = $netSales > 0 ? ($netProfitAmount / $netSales) * 100 : 0;
        }

        // --- 4. NEW CUSTOMERS ---
        $newCustomers = 0;
        if ($canViewCustomers) {
            $customersQuery = Customer::where('created_by', $createdBy);
            if (!$isDemo) {
                $customersQuery->whereDate('created_at', $today);
            }
            $newCustomers = (int) $customersQuery->count();
        }

        // --- 5. LOW STOCK ---
        $lowStock = 0;
        if ($canViewProducts) {
            $lowStock = (int) Product::where('created_by', $createdBy)
                ->where('status', 'active')
                ->whereRaw('stock_quantity <= min_stock_level')
                ->count();
        }

        return response()->json([
            'date' => $today,
            'sales_summary' => [
                'transactions'   => $salesCount,
                'gross_sales'    => $grossSales,
                'discounts'      => $salesDiscount,
                'taxable_amount' => $taxableSalesAmount,
                'tax'            => $salesTax,
                'net_sales'      => $netSales,
                'items_sold'     => $itemsSold,
                'returns'        => $salesReturns,
                'average_sale'   => $avgSale,
            ],
            'purchase_summary' => [
                'transactions'   => $purchaseCount,
                'gross_purchase' => $grossPurchase,
                'taxable_amount' => $taxablePurchaseAmount,
                'tax'            => $purchaseTax,
                'net_purchase'   => $netPurchase,
                'items_purchased'=> $itemsPurchased,
                'returns'        => $purchaseReturns,
                'average_purchase'=> $avgPurchase,
            ],
            'profit' => [
                'cogs'                 => $cogs,
                'gross_profit_amount'  => $grossProfitAmount,
                'gross_profit_percent' => $grossProfitPercent,
                'net_profit_amount'    => $netProfitAmount,
                'net_profit_percent'   => $netProfitPercent,
            ],
            'new_customers' => $newCustomers,
            'low_stock'     => $lowStock,
        ]);
    }
}