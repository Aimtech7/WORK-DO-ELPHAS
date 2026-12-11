<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BarcodePrintController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'brand', 'unit'])
            ->where('created_by', createdBy())
            ->where('status', 'active');

        if ($request->has('search') && !empty($request->search)) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('sku', 'like', '%' . $request->search . '%')
                  ->orWhere('selling_price', 'like', '%' . $request->search . '%')
                  ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category_id', $request->category);
        }

        $perPage = $request->input('per_page', 10);
        if (!is_numeric($perPage) || $perPage < 1) {
            $perPage = 10;
        }

        $products = $query->paginate((int) $perPage)->withQueryString();
        $categories = Category::where('created_by', createdBy())->where('status', 'active')->get(['id', 'name']);

        return Inertia::render('barcode-print/index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $request->search ?? '',
                'category' => $request->category ?? 'all',
                'per_page' => (int) $perPage,
                'page' => (int) $request->input('page', 1),
            ],
        ]);
    }
}
