<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AutomationLog;
use App\Models\Product;
use App\Models\PurchaseRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WebhookController extends Controller
{
    /**
     * Endpoint for n8n or direct webhook trigger to create automated PR
     */
    public function handleStockLow(Request $request)
    {
        $validated = $request->validate([
            'product_id'        => 'required|exists:products,id',
            'suggested_reorder' => 'nullable|integer|min:1',
            'triggered_by'      => 'nullable|string',
        ]);

        $product = Product::findOrFail($validated['product_id']);

        $targetStock = $product->minimum_stock * 3;
        $quantity = $validated['suggested_reorder'] ?? max(1, $targetStock - $product->stock);

        DB::beginTransaction();

        try {
            // Create automated PR
            $pr = PurchaseRequest::create([
                'request_number' => PurchaseRequest::generateRequestNumber(),
                'status'         => 'REQUESTED',
                'reason'         => "Automated Replenishment Triggered by n8n (Stock: {$product->stock}, Min: {$product->minimum_stock})",
            ]);

            $pr->items()->create([
                'product_id'    => $product->id,
                'quantity'      => $quantity,
                'current_stock' => $product->stock,
                'minimum_stock' => $product->minimum_stock,
            ]);

            // Log automation activity
            $log = AutomationLog::create([
                'event'        => 'LOW_STOCK_DETECTED',
                'product_id'   => $product->id,
                'action'       => "Created Purchase Request {$pr->request_number} for {$quantity} units",
                'reference'    => $pr->request_number,
                'triggered_by' => $validated['triggered_by'] ?? 'n8n Workflow',
                'payload'      => $request->all(),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Automated Purchase Request created',
                'data'    => [
                    'purchase_request' => $pr->load('items.product'),
                    'log'              => $log,
                ],
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Automation webhook failed: ' . $e->getMessage(),
            ], 500);
        }
    }
}
