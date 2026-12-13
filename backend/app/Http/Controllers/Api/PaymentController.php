<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\StorePaymentRequest;
use App\Http\Requests\Payment\UpdatePaymentStatusRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class PaymentController extends Controller
{
    public function store(StorePaymentRequest $request, PaymentService $paymentService): PaymentResource
    {
        $payment = $paymentService->submitProof(
            $request->validated(),
            $request->user(),
            $request->file('proof_image'),
        );

        return new PaymentResource($payment);
    }

    public function updateStatus(
        UpdatePaymentStatusRequest $request,
        Payment $payment,
        PaymentService $paymentService
    ): JsonResponse {
        $result = $paymentService->updateStatus(
            $payment,
            $request->validated()
        );

        return response()->json($result);
    }

    public function proof(Payment $payment)
    {
        abort_unless(
            $payment->proof_image && Storage::disk('local')->exists($payment->proof_image),
            404,
        );

        return Storage::disk('local')->download($payment->proof_image);
    }

    public function instructions(): JsonResponse
    {
        return response()->json([
            'message' => 'Informasi pembayaran berhasil diambil.',
            'payment_methods' => config('sipgo.payments'),
        ]);
    }
}
