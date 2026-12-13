<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->role || $user->role->name !== 'Admin') {
            return response()->json([
                'message' => 'Akses ditolak. Khusus Admin.',
            ], 403);
        }

        return $next($request);
    }
}
