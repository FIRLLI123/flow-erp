<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseRequest;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseRequestController extends Controller
{
    public function index()
    {
        $requests = PurchaseRequest::with(['items.product'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Purchase requests retrieved successfully',
            'data'    => $requests,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'reason'             => 'nullable|string',
            'items'              => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity'   => 'required|integer|min:1',
        ]);

        DB::beginTransaction();

        try {
            $pr = PurchaseRequest::create([
                'request_number' => PurchaseRequest::generateRequestNumber(),
                'status'         => 'REQUESTED',
                'reason'         => $validated['reason'] ?? 'Automated Stock Replenishment',
            ]);

            foreach ($validated['items'] as $itemData) {
                $product = \App\Models\Product::findOrFail($itemData['product_id']);
                $pr->items()->create([
                    'product_id'    => $product->id,
                    'quantity'      => $itemData['quantity'],
                    'current_stock' => $product->stock,
                    'minimum_stock' => $product->minimum_stock,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Purchase request created successfully',
                'data'    => $pr->load('items.product'),
            ], 201);

        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to create PR: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(PurchaseRequest $purchaseRequest)
    {
        return response()->json([
            'success' => true,
            'message' => 'Purchase request retrieved successfully',
            'data'    => $purchaseRequest->load('items.product'),
        ]);
    }

    /**
     * Fulfill PR — Receive goods into inventory
     */
    public function complete(PurchaseRequest $purchaseRequest)
    {
        if ($purchaseRequest->status === 'COMPLETED') {
            return response()->json([
                'success' => false,
                'message' => 'Purchase request is already completed',
            ], 422);
        }

        DB::beginTransaction();

        try {
            foreach ($purchaseRequest->items as $item) {
                $product = $item->product;
                $product->increment('stock', $item->quantity);

                StockMovement::create([
                    'product_id'     => $product->id,
                    'type'           => 'IN',
                    'quantity'       => $item->quantity,
                    'reference_type' => 'PurchaseRequest',
                    'reference_id'   => $purchaseRequest->id,
                    'notes'          => "Fulfillment of {$purchaseRequest->request_number}",
                ]);
            }

            $purchaseRequest->update(['status' => 'COMPLETED']);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Purchase request completed and stock restocked successfully',
                'data'    => $purchaseRequest->fresh('items.product'),
            ]);

        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Fulfillment failed: ' . $e->getMessage(),
            ], 500);
        }
    }
}
