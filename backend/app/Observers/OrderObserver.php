<?php

namespace App\Observers;

use App\Models\Order;
use App\Services\ActivityLogService;
use Illuminate\Support\Arr;

class OrderObserver
{
    private const AUDITED_FIELDS = [
        'status',
        'queue_code',
    ];

    public function __construct(
        private ActivityLogService $activityLog
    ) {}

    public function updated(Order $order): void
    {
        $newValues = Arr::only(
            $order->getChanges(),
            self::AUDITED_FIELDS
        );

        if (empty($newValues)) {
            return;
        }

        $oldValues = Arr::only(
            $order->getRawOriginal(),
            array_keys($newValues)
        );

        $this->activityLog->record(
            'update',
            $order,
            "Memperbarui pesanan {$order->order_number}",
            $oldValues,
            $newValues
        );
    }

    public function deleted(Order $order): void
    {
        $this->activityLog->record(
            'delete',
            $order,
            "Menghapus pesanan {$order->order_number}",
            Arr::only(
                $order->getAttributes(),
                [
                    'order_number',
                    'status',
                    'queue_code',
                    'total',
                ]
            ),
            []
        );
    }
}
