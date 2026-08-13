<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AutomationLog;

class AutomationLogController extends Controller
{
    public function index()
    {
        $logs = AutomationLog::with('product')
            ->orderByDesc('created_at')
            ->limit(50)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Automation logs retrieved successfully',
            'data'    => $logs,
        ]);
    }
}
