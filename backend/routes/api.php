<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;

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
Route::get('products/{product}/movements', [ProductController::class, 'movements']);
Route::post('products/{product}/adjust-stock',  [ProductController::class, 'adjustStock']);
Route::apiResource('products', ProductController::class);
