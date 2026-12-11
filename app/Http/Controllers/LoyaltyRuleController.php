<?php

namespace App\Http\Controllers;

use App\Models\LoyaltyRule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class LoyaltyRuleController extends Controller
{
    /**
     * Display a listing of loyalty rules.
     */
    public function index(Request $request)
    {
        $query = LoyaltyRule::where('created_by', createdBy());

        if ($request->has('search') && !empty($request->search)) {
            $search = $request->search;
            $query->where('rule_name', 'like', "%{$search}%");
        }

        if ($request->has('status') && $request->status && $request->status !== '_empty_' && $request->status !== 'all') {
            $query->where('status', $request->status === 'active' || $request->status === '1' || $request->status === true);
        }

        // Handle sorting with validation
        $allowedSortFields = ['rule_name', 'min_spent', 'max_spent', 'points', 'status', 'created_at', 'updated_at'];
        $sortField = $request->input('sort_field', 'id');
        $sortDirection = $request->input('sort_direction', 'asc');

        if (!in_array($sortField, $allowedSortFields)) {
            $sortField = 'id';
        }
        $sortDirection = in_array($sortDirection, ['asc', 'desc']) ? $sortDirection : 'asc';

        $query->orderBy($sortField, $sortDirection)->orderBy('id', 'desc');

        // Handle pagination with validation
        $perPage = $request->input('per_page', 10);
        if (!is_numeric($perPage) || $perPage < 1 || $perPage > 100) {
            $perPage = 10;
        }

        $rules = $query->paginate($perPage);

        return Inertia::render('loyalty-rules/index', [
            'rules' => $rules,
            'filters' => [
                'search' => $request->search ?? '',
                'status' => $request->status ?? '',
                'sort_field' => $sortField,
                'sort_direction' => $sortDirection,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Store a newly created loyalty rule.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'rule_name' => 'required|string|max:255',
            'min_spent' => 'required|numeric|min:0',
            'max_spent' => 'required|numeric|gte:min_spent',
            'points' => 'required|numeric|min:0.01',
            'status' => 'nullable',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput();
        }

        try {
            $validated = $validator->validated();
            $validated['created_by'] = createdBy();
            
            if (isset($validated['status'])) {
                $validated['status'] = in_array($validated['status'], ['active', '1', 1, true], true);
            } else {
                $validated['status'] = true;
            }

            LoyaltyRule::create($validated);

            return redirect()->back()->with('success', __('Loyalty rule created successfully.'));
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage() ?: __('Failed to create loyalty rule.'));
        }
    }

    /**
     * Update the specified loyalty rule.
     */
    public function update(Request $request, $id)
    {
        $rule = LoyaltyRule::where('created_by', createdBy())->find($id);

        if (!$rule) {
            return redirect()->back()->with('error', __('Loyalty Rule Not Found.'));
        }

        $validator = Validator::make($request->all(), [
            'rule_name' => 'required|string|max:255',
            'min_spent' => 'required|numeric|min:0',
            'max_spent' => 'required|numeric|gte:min_spent',
            'points' => 'required|numeric|min:0.01',
            'status' => 'nullable',
        ]);

        if ($validator->fails()) {
            return redirect()->back()->withErrors($validator)->withInput();
        }

        try {
            $validated = $validator->validated();
            if (isset($validated['status'])) {
                $validated['status'] = in_array($validated['status'], ['active', '1', 1, true], true);
            }
            $rule->update($validated);

            return redirect()->back()->with('success', __('Loyalty rule updated successfully.'));
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage() ?: __('Failed to update loyalty rule.'));
        }
    }

    /**
     * Remove the specified loyalty rule.
     */
    public function destroy($id)
    {
        $rule = LoyaltyRule::where('created_by', createdBy())->find($id);

        if ($rule) {
            try {
                $rule->delete();
                return redirect()->back()->with('success', __('Loyalty rule deleted successfully.'));
            } catch (\Exception $e) {
                return redirect()->back()->with('error', $e->getMessage() ?: __('Failed to delete loyalty rule.'));
            }
        } else {
            return redirect()->back()->with('error', __('Loyalty Rule Not Found.'));
        }
    }

    /**
     * Toggle active/inactive status.
     */
    public function toggleStatus($id)
    {
        $rule = LoyaltyRule::where('created_by', createdBy())->find($id);

        if ($rule) {
            try {
                $rule->status = !$rule->status;
                $rule->save();

                return redirect()->back()->with('success', __('Loyalty rule status updated successfully.'));
            } catch (\Exception $e) {
                return redirect()->back()->with('error', $e->getMessage() ?: __('Failed to update loyalty rule status.'));
            }
        } else {
            return redirect()->back()->with('error', __('Loyalty Rule Not Found.'));
        }
    }
}
