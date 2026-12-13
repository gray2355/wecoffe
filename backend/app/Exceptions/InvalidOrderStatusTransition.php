<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

class InvalidOrderStatusTransition extends RuntimeException
{
    public function __construct(
        public readonly string $currentStatus,
        public readonly string $requestedStatus,
    ) {
        parent::__construct('Perubahan status pesanan tidak diizinkan.');
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'current_status' => $this->currentStatus,
            'requested_status' => $this->requestedStatus,
        ], 422);
    }
}
