<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SalesOrder;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SalesOrderController extends Controller
{
    // ── TAX rate (11%) ─────────────────────────────────────────────────────
    const TAX_RATE = 0.11;

    public function index(Request $request)
    {
        $query = SalesOrder::with('customer')
            ->withCount('items')
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('order_number', 'like', "%{$s}%")
                  ->orWhereHas('customer', fn($q2) => $q2->where('name', 'like', "%{$s}%"));
            });
        }

        return response()->json([
            'success' => true,
            'message' => 'Orders retrieved successfully',
            'data'    => $query->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'notes'       => 'nullable|string',
            'items'       => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity'   => 'required|integer|min:1',
        ]);

        DB::beginTransaction();

        try {
            // Validate stock & build items
            $orderItems = [];
            $subtotal   = 0;

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    DB::rollBack();
                    return response()->json([
                        'success' => false,
                        'message' => "Insufficient stock for product: {$product->name}. Available: {$product->stock}",
                    ], 422);
                }

                $lineSubtotal = $product->price * $item['quantity'];
                $subtotal    += $lineSubtotal;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'quantity'   => $item['quantity'],
                    'price'      => $product->price,        // snapshot
                    'subtotal'   => $lineSubtotal,
                ];
            }

            $tax   = round($subtotal * self::TAX_RATE, 2);
            $total = $subtotal + $tax;

            // Create order
            $order = SalesOrder::create([
                'order_number' => SalesOrder::generateOrderNumber(),
                'customer_id'  => $validated['customer_id'],
                'status'       => 'PENDING_PAYMENT',
                'subtotal'     => $subtotal,
                'tax'          => $tax,
                'total'        => $total,
                'notes'        => $validated['notes'] ?? null,
            ]);

            // Attach items
            $order->items()->createMany($orderItems);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Sales order created successfully',
                'data'    => $order->load(['customer', 'items.product']),
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to create order: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(SalesOrder $order)
    {
        return response()->json([
            'success' => true,
            'message' => 'Order retrieved successfully',
            'data'    => $order->load(['customer', 'items.product', 'payment']),
        ]);
    }
}
