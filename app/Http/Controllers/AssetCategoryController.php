<?php

namespace App\Http\Controllers;

use App\Models\AssetCategory;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AssetCategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = AssetCategory::where('created_by', createdBy());

        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->has('status') && $request->status && $request->status !== '_empty_' && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $allowedSortFields = ['name', 'description', 'status', 'created_at', 'updated_at'];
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

        $assetCategories = $query->paginate($perPage);

        return Inertia::render('asset-categories/index', [
            'assetCategories' => $assetCategories,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? '',
                'sort_field' => $sortField,
                'sort_direction' => $sortDirection,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('asset_categories', 'name')->where('created_by', createdBy())
            ],
            'description' => 'nullable|string',
            'status' => 'required|in:active,inactive',
        ]);

        $validated['created_by'] = createdBy();

        AssetCategory::create($validated);

        return redirect()->back()->with('success', __('Asset category created successfully.'));
    }

    public function update(Request $request, AssetCategory $assetCategory)
    {
        if ($assetCategory->created_by !== createdBy()) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('asset_categories', 'name')
                    ->where('created_by', createdBy())
                    ->ignore($assetCategory->id)
            ],
            'description' => 'nullable|string',
            'status' => 'required|in:active,inactive',
        ]);

        $assetCategory->update($validated);

        return redirect()->back()->with('success', __('Asset category updated successfully.'));
    }

    public function destroy(AssetCategory $assetCategory)
    {
        if ($assetCategory->created_by !== createdBy()) {
            abort(403);
        }

        $assetCategory->delete();

        return redirect()->back()->with('success', __('Asset category deleted successfully.'));
    }

    public function toggleStatus(AssetCategory $assetCategory)
    {
        if ($assetCategory->created_by !== createdBy()) {
            abort(403);
        }

        $newStatus = $assetCategory->status === 'active' ? 'inactive' : 'active';
        $assetCategory->update(['status' => $newStatus]);

        return redirect()->back()->with('success', __('Asset category status updated successfully.'));
    }
}

