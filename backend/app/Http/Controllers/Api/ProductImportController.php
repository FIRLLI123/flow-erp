<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class ProductImportController extends Controller
{
    /**
     * Fetch catalog from external public API (DummyJSON)
     */
    public function fetchExternalCatalog(Request $request)
    {
        $apiUrl = env('EXTERNAL_PRODUCT_API_URL', 'https://dummyjson.com');

        try {
            $response = Http::timeout(8)->get("{$apiUrl}/products", [
                'limit' => 20,
                'select' => 'id,title,description,price,category,thumbnail',
            ]);

            if ($response->failed()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to fetch external product catalog',
                ], 502);
            }

            $externalData = $response->json();

            // Transform data format for frontend preview
            $transformed = collect($externalData['products'] ?? [])->map(function ($item) {
                return [
                    'external_id' => $item['id'],
                    'title'       => $item['title'],
                    'description' => $item['description'],
                    'price_usd'   => $item['price'],
                    // Convert USD to IDR estimate (1 USD = Rp 15,500)
                    'price_idr'   => round($item['price'] * 15500, -3),
                    'category'    => Str::title($item['category']),
                    'suggested_sku' => 'EXT-' . strtoupper(Str::slug(Str::limit($item['title'], 6, ''))) . '-' . $item['id'],
                    'thumbnail'   => $item['thumbnail'] ?? null,
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'External product catalog retrieved successfully',
                'data'    => $transformed,
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'External API error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Import an external product into local FlowERP database
     */
    public function importProduct(Request $request)
    {
        $validated = $request->validate([
            'external_id'    => 'required',
            'title'          => 'required|string|max:255',
            'description'    => 'nullable|string',
            'price_idr'      => 'required|numeric|min:0',
            'category_name'  => 'required|string|max:100',
            'initial_stock'  => 'nullable|integer|min:1',
            'minimum_stock'  => 'nullable|integer|min:1',
        ]);

        // 1. Find or create Category
        $category = Category::firstOrCreate(
            ['name' => $validated['category_name']],
            ['description' => "Imported category: {$validated['category_name']}"]
        );

        // 2. Generate unique SKU
        $sku = 'EXT-' . strtoupper(Str::slug(Str::limit($validated['title'], 6, ''))) . '-' . $validated['external_id'];

        $existing = Product::where('sku', $sku)->first();
        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => "Product with SKU {$sku} has already been imported.",
            ], 422);
        }

        $stock = $validated['initial_stock'] ?? 15;
        $minStock = $validated['minimum_stock'] ?? 5;

        // 3. Create Local Product
        $product = Product::create([
            'category_id'   => $category->id,
            'sku'           => $sku,
            'name'          => $validated['title'],
            'description'   => $validated['description'] ?? null,
            'price'         => $validated['price_idr'],
            'stock'         => $stock,
            'minimum_stock' => $minStock,
            'status'        => 'active',
        ]);

        // 4. Initial Stock Movement
        StockMovement::create([
            'product_id'     => $product->id,
            'type'           => 'IN',
            'quantity'       => $stock,
            'reference_type' => 'ExternalImport',
            'reference_id'   => $validated['external_id'],
            'notes'          => 'Imported from External Product Catalog API',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Product imported into local database successfully',
            'data'    => $product->load('category'),
        ], 201);
    }
}
