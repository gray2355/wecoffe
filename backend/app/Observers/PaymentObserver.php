<?php

namespace App\Observers;

use App\Models\Payment;
use App\Services\ActivityLogService;

class PaymentObserver
{
    public function __construct(
        private ActivityLogService $activityLog
    ) {}

    public function updated(Payment $payment): void
    {
        if (! $payment->wasChanged('payment_status')) {
            return;
        }

        $orderNumber = $payment->order?->order_number
            ?? $payment->order_id;

        $description = match ($payment->payment_status) {
            Payment::STATUS_VERIFIED => "Mengonfirmasi pembayaran {$orderNumber}",

            Payment::STATUS_REJECTED => "Menolak pembayaran {$orderNumber}",

            default => "Mengubah pembayaran {$orderNumber}",
        };

        $this->activityLog->record(
            'update',
            $payment,
            $description,
            [
                'payment_status' => $payment->getRawOriginal('payment_status'),
            ],
            [
                'payment_status' => $payment->payment_status,
            ]
        );
    }
}
