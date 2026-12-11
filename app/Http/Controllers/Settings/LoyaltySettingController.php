<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class LoyaltySettingController extends Controller
{
    /**
     * Update loyalty & rewards settings for the company.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request)
    {
        try {
            $validated = $request->validate([
                'loyalty_enabled' => 'nullable|in:0,1,true,false',
                'loyalty_points_conversion' => 'required|numeric|min:1',
                'loyalty_discount_amount' => 'required|numeric|min:0.01',
                'loyalty_min_points_to_redeem' => 'nullable|numeric|min:0',
            ]);

            $userId = auth()->id();
            if (auth()->user()->type !== 'company' && auth()->user()->created_by) {
                $userId = auth()->user()->created_by;
            }

            $validated['loyalty_enabled'] = !empty($validated['loyalty_enabled']) && in_array($validated['loyalty_enabled'], ['1', 'true', true], true) ? '1' : '0';
            $validated['loyalty_min_points_to_redeem'] = $validated['loyalty_min_points_to_redeem'] ?? '0';

            foreach ($validated as $key => $value) {
                updateSetting($key, (string) $value, $userId);
            }

            return redirect()->back()->with('success', __('Loyalty settings updated successfully.'));
        } catch (\Exception $e) {
            return redirect()->back()->with('error', __('Failed to update loyalty settings: :error', ['error' => $e->getMessage()]));
        }
    }
}

