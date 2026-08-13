<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AutomationLogController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProductImportController;
use App\Http\Controllers\Api\PurchaseRequestController;
use App\Http\Controllers\Api\SalesOrderController;
use App\Http\Controllers\Api\WebhookController;

/*
|--------------------------------------------------------------------------
| API Routes — FlowERP
|--------------------------------------------------------------------------
*/

// ── Health Check ─────────────────────────────────────────────────────────
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'FlowERP API is running',
        'data'    => [
            'app'     => config('app.name'),
            'version' => '1.0.0',
            'env'     => config('app.env'),
        ],
    ]);
});

// ── Dashboard Metrics ─────────────────────────────────────────────────────
Route::get('/dashboard', [DashboardController::class, 'index']);

// ── Inventory: Categories ─────────────────────────────────────────────────
Route::apiResource('categories', CategoryController::class);

// ── Inventory: Products ───────────────────────────────────────────────────
Route::get('products/{product}/movements',      [ProductController::class, 'movements']);
Route::post('products/{product}/adjust-stock',  [ProductController::class, 'adjustStock']);
Route::apiResource('products', ProductController::class);

// ── External API Integration ──────────────────────────────────────────────
Route::get('integrations/products/external', [ProductImportController::class, 'fetchExternalCatalog']);
Route::post('integrations/products/import',   [ProductImportController::class, 'importProduct']);

// ── Customer Management ───────────────────────────────────────────────────
Route::apiResource('customers', CustomerController::class);

// ── Sales Orders ──────────────────────────────────────────────────────────
Route::get('orders',        [SalesOrderController::class, 'index']);
Route::post('orders',       [SalesOrderController::class, 'store']);
Route::get('orders/{order}', [SalesOrderController::class, 'show']);

// ── Payments (Mock Gateway) ───────────────────────────────────────────────
Route::get('payments',           [PaymentController::class, 'index']);
Route::post('payments',          [PaymentController::class, 'store']);
Route::get('payments/{payment}', [PaymentController::class, 'show']);

// ── Purchase Requests (Replenishment) ──────────────────────────────────────
Route::get('purchase-requests',                   [PurchaseRequestController::class, 'index']);
Route::post('purchase-requests',                  [PurchaseRequestController::class, 'store']);
Route::get('purchase-requests/{purchaseRequest}', [PurchaseRequestController::class, 'show']);
Route::post('purchase-requests/{purchaseRequest}/complete', [PurchaseRequestController::class, 'complete']);

// ── Automation & Webhooks ─────────────────────────────────────────────────
Route::post('webhooks/stock-low', [WebhookController::class, 'handleStockLow']);
Route::get('automation-logs',     [AutomationLogController::class, 'index']);
