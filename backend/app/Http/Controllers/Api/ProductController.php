<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')
            ->orderBy('name');

        // Filter by low stock
        if ($request->boolean('low_stock')) {
            $query->whereRaw('stock <= minimum_stock');
        }

        // Filter by category
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        $products = $query->get()->map(function ($product) {
            return array_merge($product->toArray(), [
                'stock_status' => $product->stock_status,
                'is_low_stock' => $product->is_low_stock,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Products retrieved successfully',
            'data'    => $products,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id'   => 'nullable|exists:categories,id',
            'sku'           => 'required|string|max:100|unique:products,sku',
            'name'          => 'required|string|max:255',
            'description'   => 'nullable|string',
            'price'         => 'required|numeric|min:0',
            'stock'         => 'required|integer|min:0',
            'minimum_stock' => 'required|integer|min:0',
            'status'        => 'nullable|in:active,inactive',
        ]);

        $product = Product::create($validated);

        // Create initial stock movement if stock > 0
        if ($product->stock > 0) {
            StockMovement::create([
                'product_id'     => $product->id,
                'type'           => 'IN',
                'quantity'       => $product->stock,
                'reference_type' => 'Initial',
                'reference_id'   => null,
                'notes'          => 'Initial stock entry',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data'    => $product->load('category'),
        ], 201);
    }

    public function show(Product $product)
    {
        $product->load('category');

        $movements = $product->stockMovements()
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Product retrieved successfully',
            'data'    => array_merge($product->toArray(), [
                'stock_status'    => $product->stock_status,
                'is_low_stock'    => $product->is_low_stock,
                'stock_movements' => $movements,
            ]),
        ]);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id'   => 'nullable|exists:categories,id',
            'sku'           => 'required|string|max:100|unique:products,sku,' . $product->id,
            'name'          => 'required|string|max:255',
            'description'   => 'nullable|string',
            'price'         => 'required|numeric|min:0',
            'minimum_stock' => 'required|integer|min:0',
            'status'        => 'nullable|in:active,inactive',
        ]);

        // Do not allow updating stock directly — use stock adjustments
        $product->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data'    => array_merge($product->fresh('category')->toArray(), [
                'stock_status' => $product->fresh()->stock_status,
                'is_low_stock' => $product->fresh()->is_low_stock,
            ]),
        ]);
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
            'data'    => null,
        ]);
    }

    /**
     * Manual stock adjustment
     */
    public function adjustStock(Request $request, Product $product)
    {
        $validated = $request->validate([
            'type'     => 'required|in:IN,OUT,ADJUSTMENT',
            'quantity' => 'required|integer|min:1',
            'notes'    => 'nullable|string',
        ]);

        if ($validated['type'] === 'OUT' && $product->stock < $validated['quantity']) {
            return response()->json([
                'success' => false,
                'message' => 'Insufficient stock',
            ], 422);
        }

        $delta = $validated['type'] === 'OUT'
            ? -$validated['quantity']
            : $validated['quantity'];

        $product->increment('stock', $delta);

        StockMovement::create([
            'product_id'     => $product->id,
            'type'           => $validated['type'],
            'quantity'       => $validated['quantity'],
            'reference_type' => 'Manual',
            'reference_id'   => null,
            'notes'          => $validated['notes'] ?? 'Manual stock adjustment',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Stock adjusted successfully',
            'data'    => array_merge($product->fresh('category')->toArray(), [
                'stock_status' => $product->fresh()->stock_status,
                'is_low_stock' => $product->fresh()->is_low_stock,
            ]),
        ]);
    }

    /**
     * Get stock movements for a product
     */
    public function movements(Product $product)
    {
        $movements = $product->stockMovements()
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Stock movements retrieved successfully',
            'data'    => $movements,
        ]);
    }
}
