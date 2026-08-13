<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\SalesOrder;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function index()
    {
        $payments = Payment::with(['salesOrder.customer'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Payments retrieved successfully',
            'data'    => $payments,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'sales_order_id' => 'required|exists:sales_orders,id',
            'payment_method' => 'required|in:QRIS,BANK_TRANSFER,VIRTUAL_ACCOUNT',
        ]);

        $order = SalesOrder::with('items.product')->findOrFail($validated['sales_order_id']);

        if ($order->status === 'PAID' || $order->status === 'COMPLETED') {
            return response()->json([
                'success' => false,
                'message' => 'Order is already paid',
            ], 422);
        }

        DB::beginTransaction();

        try {
            // 1. Create Payment record
            $payment = Payment::create([
                'sales_order_id'     => $order->id,
                'transaction_number' => Payment::generateTransactionNumber(),
                'payment_method'     => $validated['payment_method'],
                'amount'             => $order->total,
                'status'             => 'PAID',
                'paid_at'            => now(),
            ]);

            // 2. Update Order status
            $order->update(['status' => 'PAID']);

            // 3. Deduct Stock & Record Stock Movements
            $lowStockProducts = [];

            foreach ($order->items as $item) {
                $product = $item->product;

                // Deduct stock
                $product->decrement('stock', $item->quantity);
                $freshProduct = $product->fresh();

                // Create stock movement record
                StockMovement::create([
                    'product_id'     => $product->id,
                    'type'           => 'OUT',
                    'quantity'       => $item->quantity,
                    'reference_type' => 'SalesOrder',
                    'reference_id'   => $order->id,
                    'notes'          => "Order {$order->order_number} payment success",
                ]);

                // Check if low stock threshold reached
                if ($freshProduct->is_low_stock) {
                    $lowStockProducts[] = $freshProduct;
                }
            }

            DB::commit();

            // 4. Trigger n8n Automation Async (if low stock detected)
            foreach ($lowStockProducts as $lowProd) {
                $this->triggerN8nLowStockWebhook($lowProd);
            }

            return response()->json([
                'success' => true,
                'message' => 'Payment processed successfully and inventory updated',
                'data'    => [
                    'payment'            => $payment,
                    'order'              => $order->fresh(['customer', 'items.product']),
                    'low_stock_triggers' => count($lowStockProducts),
                ],
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Payment processing failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(Payment $payment)
    {
        return response()->json([
            'success' => true,
            'message' => 'Payment retrieved successfully',
            'data'    => $payment->load(['salesOrder.customer', 'salesOrder.items.product']),
        ]);
    }

    /**
     * Send Webhook event to n8n when stock falls below minimum
     */
    private function triggerN8nLowStockWebhook($product)
    {
        $webhookUrl = env('N8N_WEBHOOK_URL', 'http://localhost:5678/webhook/stock-low');

        $targetStock = $product->minimum_stock * 3;
        $suggestedReorder = max(1, $targetStock - $product->stock);

        $payload = [
          'product_id'        => $product->id,
          'sku'               => $product->sku,
          'product_name'      => $product->name,
          'current_stock'     => $product->stock,
          'minimum_stock'     => $product->minimum_stock,
          'suggested_reorder' => $suggestedReorder,
          'triggered_at'      => now()->toIso8601String(),
        ];

        // 1. Try sending webhook to n8n
        try {
            Http::timeout(3)->post($webhookUrl, $payload);
            Log::info("n8n webhook triggered for product {$product->sku}");
        } catch (\Throwable $e) {
            Log::warning("n8n webhook call skipped/failed (offline): " . $e->getMessage());
        }

        // 2. Automated Purchase Request & Log Creation (Fallback Engine)
        try {
            $pr = \App\Models\PurchaseRequest::create([
                'request_number' => \App\Models\PurchaseRequest::generateRequestNumber(),
                'status'         => 'REQUESTED',
                'reason'         => "Automated Replenishment for {$product->name} (Stock: {$product->stock}, Min: {$product->minimum_stock})",
            ]);

            $pr->items()->create([
                'product_id'    => $product->id,
                'quantity'      => $suggestedReorder,
                'current_stock' => $product->stock,
                'minimum_stock' => $product->minimum_stock,
            ]);

            \App\Models\AutomationLog::create([
                'event'        => 'LOW_STOCK_DETECTED',
                'product_id'   => $product->id,
                'action'       => "Created Purchase Request {$pr->request_number} for {$suggestedReorder} units",
                'reference'    => $pr->request_number,
                'triggered_by' => 'n8n Replenishment Engine',
                'payload'      => $payload,
            ]);
        } catch (\Throwable $e) {
            Log::error("Failed to create automated PR: " . $e->getMessage());
        }
    }
}
