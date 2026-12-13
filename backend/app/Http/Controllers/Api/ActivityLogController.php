<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'action' => 'nullable|in:create,update,delete,login,logout',
        ]);

        $logs = ActivityLog::query()
            ->when(
                $request->filled('action'),
                fn ($query) => $query->where(
                    'action',
                    $request->action
                )
            )
            ->latest('id')
            ->paginate(20);

        return response()->json($logs);
    }
}
