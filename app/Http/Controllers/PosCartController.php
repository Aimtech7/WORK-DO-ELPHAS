<?php

namespace App\Http\Controllers;

use App\Models\PosCart;
use App\Models\PosCartItem;
use App\Models\PosSession;
use App\Models\Product;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosCartController extends Controller
{
    /**
     * Get or create the active cart for the current session.
     * Returns the cart with items and their product+taxes loaded.
     */
    public function getOrCreate(Request $request)
    {
        $request->validate([
            'pos_session_id' => 'required|integer|exists:pos_sessions,id',
            'customer_id'    => 'nullable|exists:customers,id',
        ]);

        $user = auth()->user();
        $session = PosSession::where('id', $request->pos_session_id)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->firstOrFail();

        $cart = PosCart::forSession($session->id)
            ->forCompany(createdBy())
            ->active()
            ->with(['items.product.taxes', 'items.product.category', 'items.product.brand', 'items.product.unit', 'customer'])
            ->first();

        if (!$cart) {
            $cart = PosCart::create([
                'pos_session_id' => $session->id,
                'user_id'        => $user->id,
                'created_by'     => createdBy(),
                'customer_id'    => $request->customer_id ?? null,
                'status'         => 'active',
            ]);
            $cart->load(['items.product.taxes', 'items.product.category', 'items.product.brand', 'items.product.unit', 'customer']);
        } elseif ($request->filled('customer_id') && !$cart->customer_id) {
            $cart->customer_id = $request->customer_id;
            $cart->save();
            $cart->load('customer');
        }

        return response()->json(['success' => true, 'cart' => $cart]);
    }

    /**
     * Upsert a cart item (add or update quantity).
     */
    public function upsertItem(Request $request, PosCart $cart)
    {
        $this->authorizeCart($cart);

        $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'quantity'   => 'required|integer|min:1',
        ]);

        $product = Product::where('created_by', createdBy())
            ->with('taxes')
            ->findOrFail($request->product_id);

        $quantity  = min($request->quantity, $product->stock_quantity);
        $lineTotal = $quantity * $product->selling_price;

        $item = PosCartItem::updateOrCreate(
            ['pos_cart_id' => $cart->id, 'product_id' => $product->id],
            [
                'product_name' => $product->name,
                'product_sku'  => $product->sku,
                'unit_price'   => $product->selling_price,
                'quantity'     => $quantity,
                'line_total'   => $lineTotal,
            ]
        );

        return redirect()->back();
    }

    /**
     * Remove a single item from the cart.
     */
    public function removeItem(PosCart $cart, PosCartItem $item)
    {
        $this->authorizeCart($cart);

        if ($item->pos_cart_id !== $cart->id) {
            return redirect()->back()->with('error', __('Item does not belong to this cart'));
        }

        $item->delete();

        return redirect()->back()->with('success', __('Item removed from cart'));
    }

    /**
     * Update cart-level fields: customer, discount, notes.
     */
    public function update(Request $request, PosCart $cart)
    {
        $this->authorizeCart($cart);

        $request->validate([
            'customer_id'     => 'nullable|integer|exists:customers,id',
            'discount_amount' => 'nullable|numeric|min:0',
            'notes'           => 'nullable|string|max:1000',
        ]);

        $data = [];

        if ($request->has('customer_id')) {
            // Validate customer belongs to company when provided
            if ($request->customer_id) {
                Customer::where('created_by', createdBy())->findOrFail($request->customer_id);
            }
            $data['customer_id'] = $request->customer_id;
        }

        if ($request->has('discount_amount')) {
            $data['discount_amount'] = max(0, (float) $request->discount_amount);
        }

        if ($request->has('notes')) {
            $data['notes'] = $request->notes;
        }

        $cart->update($data);

        if ($request->isMethod('post')) {
            return redirect()->back()->with('success', __('Customer updated successfully'));
        }

        return response()->json(['success' => true]);
    }

    /**
     * Clear all items from the cart (keeps the cart record active).
     */
    public function clearItems(PosCart $cart)
    {
        $this->authorizeCart($cart);

        DB::transaction(function () use ($cart) {
            $cart->items()->delete();
            $cart->update([
                'discount_amount' => 0,
                'notes'           => null,
            ]);
        });

        $cart->delete();

        return redirect()->back()->with('success', __('Cart cleared successfully'));
    }

    /**
     * Place an active cart on hold and decrement inventory stock.
     */
    public function hold(Request $request, PosCart $cart)
    {
        $this->authorizeCart($cart, ['active']);

        if ($cart->items()->count() === 0) {
            return redirect()->back()->with('error', __('Cannot hold an empty cart.'));
        }

        $request->validate([
            'hold_name'       => 'nullable|string|max:255',
            'customer_id'     => 'nullable|exists:customers,id',
            'discount_amount' => 'nullable|numeric|min:0',
            'notes'           => 'nullable|string',
        ]);

        DB::transaction(function () use ($request, $cart) {
            if ($request->has('hold_name')) {
                $cart->hold_name = $request->hold_name;
            }
            if ($request->has('customer_id')) {
                $cart->customer_id = $request->customer_id;
            }
            if ($request->has('discount_amount')) {
                $cart->discount_amount = max(0, (float) $request->discount_amount);
            }
            if ($request->has('notes')) {
                $cart->notes = $request->notes;
            }

            // Decrement product stock for each held cart item
            foreach ($cart->items as $item) {
                Product::where('id', $item->product_id)
                    ->where('created_by', createdBy())
                    ->decrement('stock_quantity', $item->quantity);
            }

            $cart->status = 'hold';
            $cart->save();
        });

        return redirect()->back()->with('success', __('Cart placed on hold successfully.'));
    }

    /**
     * Get all held carts for the current session.
     */
    public function getHeldCarts(Request $request)
    {
        $request->validate([
            'pos_session_id' => 'required|integer|exists:pos_sessions,id',
        ]);

        $heldCarts = PosCart::forSession($request->pos_session_id)
            ->forCompany(createdBy())
            ->where('status', 'hold')
            ->with(['items.product.taxes', 'items.product.category', 'items.product.brand', 'items.product.unit', 'customer'])
            ->orderBy('updated_at', 'desc')
            ->get();

        return response()->json(['success' => true, 'held_carts' => $heldCarts]);
    }

    /**
     * Resume a held cart: restore stock and restore cart to active.
     */
    public function resume(PosCart $cart)
    {
        $this->authorizeCart($cart, ['hold']);

        // Check if there is an existing active cart with items
        $activeCart = PosCart::forSession($cart->pos_session_id)
            ->forCompany(createdBy())
            ->where('user_id', auth()->id())
            ->active()
            ->with('items')
            ->first();

        if ($activeCart && $activeCart->items->count() > 0) {
            return redirect()->back()->with('error', __('Cannot resume order while your current cart has items. Please hold or clear the current cart first.'));
        }

        DB::transaction(function () use ($cart, $activeCart) {
            // Delete empty active cart if exists
            if ($activeCart) {
                $activeCart->items()->delete();
                $activeCart->delete();
            }

            // Restore product stock so normal checkout can deduct it
            foreach ($cart->items as $item) {
                Product::where('id', $item->product_id)
                    ->where('created_by', createdBy())
                    ->increment('stock_quantity', $item->quantity);
            }

            $cart->status = 'active';
            $cart->save();
        });

        return redirect()->back()->with('success', __('Held order resumed successfully.'));
    }

    /**
     * Cancel/delete a held cart: restore product stock and delete cart record.
     */
    public function cancelHold(PosCart $cart)
    {
        $this->authorizeCart($cart, ['hold']);

        DB::transaction(function () use ($cart) {
            // Restore product stock
            foreach ($cart->items as $item) {
                Product::where('id', $item->product_id)
                    ->where('created_by', createdBy())
                    ->increment('stock_quantity', $item->quantity);
            }

            $cart->items()->delete();
            $cart->delete();
        });

        return redirect()->back()->with('success', __('Held order cancelled successfully.'));
    }

    /**
     * Ensure the cart belongs to the authenticated user's company and has an allowed status.
     */
    private function authorizeCart(PosCart $cart, array $allowedStatuses = ['active']): void
    {
        if ($cart->created_by !== createdBy() || $cart->user_id !== auth()->id() || !in_array($cart->status, $allowedStatuses)) {
            abort(403, __('Unauthorized access to cart.'));
        }
    }
}
