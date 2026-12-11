<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\AssetCategory;
use App\Models\Branch;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AssetController extends Controller
{
    public function index(Request $request)
    {
        $query = Asset::with(['category', 'branch'])->where('created_by', createdBy());

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('branch_id') && $request->branch_id && $request->branch_id !== 'all') {
            $query->where('branch_id', $request->branch_id);
        }

        if ($request->has('asset_category_id') && $request->asset_category_id && $request->asset_category_id !== 'all') {
            $query->where('asset_category_id', $request->asset_category_id);
        }

        if ($request->has('purchase_date_from') && $request->purchase_date_from) {
            $query->whereDate('purchase_date', '>=', $request->purchase_date_from);
        }

        if ($request->has('purchase_date_to') && $request->purchase_date_to) {
            $query->whereDate('purchase_date', '<=', $request->purchase_date_to);
        }

        $allowedSortFields = ['name', 'serial_number', 'purchase_price', 'purchase_date', 'warranty_expiry', 'status', 'created_at'];
        $sortField = $request->input('sort_field', 'created_at');
        $sortDirection = $request->input('sort_direction', 'desc');

        if (!in_array($sortField, $allowedSortFields)) {
            $sortField = 'created_at';
        }
        $sortDirection = in_array($sortDirection, ['asc', 'desc']) ? $sortDirection : 'desc';

        $query->orderBy($sortField, $sortDirection)->orderBy('id', 'desc');

        $perPage = $request->input('per_page', 10);
        if (!is_numeric($perPage) || $perPage < 1 || $perPage > 100) {
            $perPage = 10;
        }

        $assets = $query->paginate($perPage);

        // Base query for filtered status counts (applies all active filters except status)
        $statsQuery = Asset::where('created_by', createdBy());

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $statsQuery->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('branch_id') && $request->branch_id && $request->branch_id !== 'all') {
            $statsQuery->where('branch_id', $request->branch_id);
        }

        if ($request->has('asset_category_id') && $request->asset_category_id && $request->asset_category_id !== 'all') {
            $statsQuery->where('asset_category_id', $request->asset_category_id);
        }

        if ($request->has('purchase_date_from') && $request->purchase_date_from) {
            $statsQuery->whereDate('purchase_date', '>=', $request->purchase_date_from);
        }

        if ($request->has('purchase_date_to') && $request->purchase_date_to) {
            $statsQuery->whereDate('purchase_date', '<=', $request->purchase_date_to);
        }

        $statusCounts = [
            'total'     => (clone $statsQuery)->count(),
            'working'   => (clone $statsQuery)->where('status', 'working')->count(),
            'in_repair' => (clone $statsQuery)->where('status', 'in_repair')->count(),
            'damaged'   => (clone $statsQuery)->where('status', 'damaged')->count(),
        ];

        // Unfiltered KPI counts (always company-wide overview)
        $globalQuery = Asset::where('created_by', createdBy());
        $totalAssets = (clone $globalQuery)->count();
        $kpiCounts = [
            'total'     => $totalAssets,
            'working'   => (clone $globalQuery)->where('status', 'working')->count(),
            'in_repair' => (clone $globalQuery)->where('status', 'in_repair')->count(),
            'damaged'   => (clone $globalQuery)->where('status', 'damaged')->count(),
        ];

        $categories = AssetCategory::where('created_by', createdBy())
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name']);

        $branches = Branch::where('created_by', createdBy())
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('assets/index', [
            'assets' => $assets,
            'categories' => $categories,
            'branches' => $branches,
            'statusCounts' => $statusCounts,
            'kpiCounts' => $kpiCounts,
            'totalAssets' => $totalAssets,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? 'all',
                'branch_id' => $request->branch_id ?? 'all',
                'asset_category_id' => $request->asset_category_id ?? 'all',
                'purchase_date_from' => $request->purchase_date_from ?? '',
                'purchase_date_to' => $request->purchase_date_to ?? '',
                'sort_field' => $sortField,
                'sort_direction' => $sortDirection,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|string',
            'asset_category_id' => 'required|exists:asset_categories,id',
            'branch_id' => 'required|exists:branches,id',
            'serial_number' => 'nullable|string|max:255',
            'purchase_date' => 'nullable|date',
            'purchase_price' => 'nullable|numeric|min:0',
            'warranty_expiry' => 'nullable|date' . ($request->filled('purchase_date') ? '|after_or_equal:purchase_date' : ''),
            'status' => 'required|in:working,in_repair,damaged',
            'description' => 'nullable|string',
        ], [
            'warranty_expiry.after_or_equal' => __('The warranty expiry date must be greater than or equal to the purchase date.'),
        ]);

        $validated['created_by'] = createdBy();
        $validated['purchase_price'] = $validated['purchase_price'] ?? 0;

        Asset::create($validated);

        return redirect()->back()->with('success', __('Asset created successfully.'));
    }

    public function update(Request $request, Asset $asset)
    {
        if ($asset->created_by !== createdBy()) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|string',
            'asset_category_id' => 'required|exists:asset_categories,id',
            'branch_id' => 'required|exists:branches,id',
            'serial_number' => 'nullable|string|max:255',
            'purchase_date' => 'nullable|date',
            'purchase_price' => 'nullable|numeric|min:0',
            'warranty_expiry' => 'nullable|date' . ($request->filled('purchase_date') ? '|after_or_equal:purchase_date' : ''),
            'status' => 'required|in:working,in_repair,damaged',
            'description' => 'nullable|string',
        ], [
            'warranty_expiry.after_or_equal' => __('The warranty expiry date must be greater than or equal to the purchase date.'),
        ]);

        $validated['purchase_price'] = $validated['purchase_price'] ?? 0;

        $asset->update($validated);

        return redirect()->back()->with('success', __('Asset updated successfully.'));
    }

    public function destroy(Asset $asset)
    {
        if ($asset->created_by !== createdBy()) {
            abort(403);
        }

        $asset->delete();

        return redirect()->back()->with('success', __('Asset deleted successfully.'));
    }
}

