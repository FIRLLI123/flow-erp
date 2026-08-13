<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SalesOrderController;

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

// ── Inventory: Categories ─────────────────────────────────────────────────
Route::apiResource('categories', CategoryController::class);

// ── Inventory: Products ───────────────────────────────────────────────────
Route::get('products/{product}/movements',      [ProductController::class, 'movements']);
Route::post('products/{product}/adjust-stock',  [ProductController::class, 'adjustStock']);
Route::apiResource('products', ProductController::class);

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
