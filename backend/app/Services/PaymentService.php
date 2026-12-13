<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    public function __construct(private readonly OrderService $orderService) {}

    public function submitProof(array $validatedData, User $customer, UploadedFile $proofImage): Payment
    {
        return DB::transaction(function () use ($validatedData, $customer, $proofImage) {
            $order = Order::where('order_number', $validatedData['order_number'])
                ->where('customer_phone', $validatedData['customer_phone'])
                ->where('user_id', $customer->id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->ensureProofCanBeSubmitted($order);

            $path = $proofImage->store('payment-proofs', 'local');

            if (! $path) {
                Log::error('Gagal menyimpan bukti pembayaran.', ['order_id' => $order->id]);
                abort(500, 'Gagal menyimpan bukti pembayaran.');
            }

            return Payment::updateOrCreate(
                ['order_id' => $order->id],
                [
                    'payment_method' => $validatedData['payment_method'],
                    'amount' => $order->total,
                    'payment_status' => Payment::STATUS_PENDING,
                    'verified_at' => null,
                    'proof_image' => $path,
                ],
            );
        });
    }

    private function ensureProofCanBeSubmitted(Order $order): void
    {
        if ($order->status !== Order::STATUS_PENDING_PAYMENT) {
            throw ValidationException::withMessages([
                'order_number' => ['Pesanan tidak sedang menunggu pembayaran.'],
            ]);
        }

        $payment = Payment::where('order_id', $order->id)->first();

        if ($payment?->payment_status === Payment::STATUS_VERIFIED) {
            throw ValidationException::withMessages([
                'payment' => ['Pembayaran pesanan ini sudah diverifikasi.'],
            ]);
        }

        if ($payment?->payment_status === Payment::STATUS_PENDING && $payment->proof_image) {
            throw ValidationException::withMessages([
                'payment' => ['Bukti sudah dikirim, tunggu verifikasi admin.'],
            ]);
        }
    }

    public function updateStatus(Payment $payment, array $validatedData): array
    {
        return DB::transaction(function () use (
            $payment,
            $validatedData
        ) {
            $order = Order::whereKey($payment->order_id)
                ->lockForUpdate()
                ->firstOrFail();

            $payment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if (
                $payment->payment_status !== Payment::STATUS_PENDING
                || $order->status !== Order::STATUS_PENDING_PAYMENT
            ) {
                throw ValidationException::withMessages([
                    'payment' => [
                        'Pembayaran ini tidak dapat diproses lagi.',
                    ],
                ]);
            }

            $paymentStatus = $validatedData['payment_status'];

            if ($paymentStatus === Payment::STATUS_VERIFIED) {
                if (! $payment->proof_image) {
                    throw ValidationException::withMessages(['payment' => ['Bukti pembayaran belum tersedia.']]);
                }
                $queueCode = $order->queue_code ?: $this->orderService->generateQueueCode($order->order_type);

                $payment->update([
                    'payment_status' => Payment::STATUS_VERIFIED,
                    'verified_at' => now(),
                ]);

                $order->update([
                    'status' => Order::STATUS_PAID,
                    'queue_code' => $queueCode,
                ]);

                $order->statusHistories()->create([
                    'status' => Order::STATUS_PAID,
                    'description' => 'Pembayaran berhasil diverifikasi. Nomor antrean: '
                        .$queueCode,
                ]);

                return [
                    'message' => 'Pembayaran berhasil diverifikasi.',
                    'payment_status' => Payment::STATUS_VERIFIED,
                    'order_status' => Order::STATUS_PAID,
                    'queue_code' => $queueCode,
                ];
            }

            $payment->update([
                'payment_status' => Payment::STATUS_REJECTED,
                'verified_at' => null,
            ]);

            return [
                'message' => 'Pembayaran ditolak. Pelanggan dapat mengirim ulang bukti pembayaran.',
                'payment_status' => Payment::STATUS_REJECTED,
                'order_status' => $order->status,
                'queue_code' => null,
            ];
        });
    }
}
