<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Health Check
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'FlowERP API is running',
        'data' => [
            'app'     => config('app.name'),
            'version' => '1.0.0',
            'env'     => config('app.env'),
        ],
    ]);
});
