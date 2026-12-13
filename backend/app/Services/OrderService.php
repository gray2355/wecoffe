<?php

namespace App\Services;

use App\Exceptions\InvalidOrderStatusTransition;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function placeOrder(
        array $validatedData,
        User $customer
    ): Order {
        return DB::transaction(function () use (
            $validatedData,
            $customer
        ) {
            $products = Product::whereIn(
                'id',
                collect($validatedData['items'])->pluck('product_id')
            )
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = $this->calculateSubtotal($validatedData['items'], $products);

            $order = Order::create([
                'user_id' => $customer->id,
                'order_number' => 'SG-'.now()->format('YmdHis')
                    .'-'.strtoupper(Str::random(5)),
                'customer_name' => $validatedData['customer_name'],
                'customer_phone' => $validatedData['customer_phone'],
                'order_type' => $validatedData['order_type'],
                'queue_code' => null,
                'subtotal' => $subtotal,
                'total' => $subtotal,
                'notes' => $validatedData['notes'] ?? null,
                'status' => Order::STATUS_PENDING_PAYMENT,
            ]);

            $this->createOrderItems($order, $validatedData['items'], $products);

            $order->statusHistories()->create([
                'status' => Order::STATUS_PENDING_PAYMENT,
                'description' => 'Pesanan berhasil dibuat dan menunggu pembayaran.',
            ]);

            return $order->load([
                'items.product',
                'payment',
                'statusHistories',
            ]);
        });
    }

    private function calculateSubtotal(array $items, Collection $products): float
    {
        $subtotal = 0;

        foreach ($items as $item) {
            $product = $products->get($item['product_id']);

            if (! $product || ! $product->is_available) {
                throw ValidationException::withMessages([
                    'items' => ['Salah satu produk tidak tersedia.'],
                ]);
            }

            $subtotal += (float) $product->price * $item['quantity'];
        }

        return round($subtotal, 2);
    }

    private function createOrderItems(Order $order, array $items, Collection $products): void
    {
        foreach ($items as $item) {
            $product = $products->get($item['product_id']);

            $order->items()->create([
                'product_id' => $product->id,
                'quantity' => $item['quantity'],
                'price' => $product->price,
                'subtotal' => round((float) $product->price * $item['quantity'], 2),
            ]);
        }
    }

    /**
     * Membuat nomor antrean global berdasarkan jenis layanan.
     *
     * Dine-in: A-001, A-002, A-003, ...
     * Takeaway: B-001, B-002, B-003, ...
     */
    public function generateQueueCode(string $orderType): string
    {
        $normalizedType = strtolower(str_replace('-', '_', $orderType));

        $prefix = match ($normalizedType) {
            'dine_in' => 'A',
            'takeaway' => 'B',
            default => throw ValidationException::withMessages([
                'order_type' => ['Jenis layanan tidak valid.'],
            ]),
        };

        $now = now();

        DB::table('queue_counters')->insertOrIgnore([
            'order_type' => $normalizedType,
            'last_number' => 0,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $counter = DB::table('queue_counters')
            ->where('order_type', $normalizedType)
            ->lockForUpdate()
            ->first();

        $existingQueueCodes = Order::where(
            'order_type',
            $normalizedType
        )
            ->where('queue_code', 'like', $prefix.'-%')
            ->pluck('queue_code');

        $highestExistingNumber = $existingQueueCodes
            ->map(function ($code) {
                preg_match('/(\d+)$/', (string) $code, $matches);

                return isset($matches[1])
                    ? (int) $matches[1]
                    : 0;
            })
            ->max() ?? 0;

        $lastNumber = max(
            (int) ($counter->last_number ?? 0),
            $highestExistingNumber
        );

        $nextNumber = $lastNumber + 1;

        DB::table('queue_counters')
            ->where('order_type', $normalizedType)
            ->update([
                'last_number' => $nextNumber,
                'updated_at' => $now,
            ]);

        return $prefix.'-'.str_pad(
            (string) $nextNumber,
            3,
            '0',
            STR_PAD_LEFT
        );
    }

    /**
     * Memperbarui status pesanan.
     */
    public function updateStatus(
        Order $order,
        array $validatedData
    ): array {
        return DB::transaction(function () use (
            $order,
            $validatedData
        ) {
            $lockedOrder = Order::whereKey($order->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Aturan perpindahan status pesanan.
            $allowedTransitions = [
                Order::STATUS_PENDING_PAYMENT => [
                    Order::STATUS_CANCELLED,
                ],

                Order::STATUS_PAID => [
                    Order::STATUS_PREPARING,
                    Order::STATUS_CANCELLED,
                ],

                Order::STATUS_PREPARING => [
                    Order::STATUS_READY,
                    Order::STATUS_COMPLETED,
                ],

                Order::STATUS_READY => [
                    Order::STATUS_COMPLETED,
                ],

                Order::STATUS_COMPLETED => [],

                Order::STATUS_CANCELLED => [],
            ];

            $currentStatus = $lockedOrder->status;
            $newStatus = $validatedData['status'];

            if (! in_array(
                $newStatus,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )) {
                throw new InvalidOrderStatusTransition($currentStatus, $newStatus);
            }

            // Simpan status baru.
            $lockedOrder->update([
                'status' => $newStatus,
            ]);

            // Simpan riwayat perubahan status.
            $description = $validatedData['description']
                ?? match ($newStatus) {
                    Order::STATUS_PREPARING => 'Pesanan mulai diproses oleh barista.',
                    Order::STATUS_READY => 'Pesanan sudah siap diambil pelanggan.',
                    Order::STATUS_COMPLETED => 'Pesanan telah selesai.',
                    Order::STATUS_CANCELLED => 'Pesanan dibatalkan.',
                    default => 'Status pesanan diperbarui.',
                };

            $lockedOrder->statusHistories()->create([
                'status' => $newStatus,
                'description' => $description,
            ]);

            return [
                'order_number' => $lockedOrder->order_number,
                'status' => $newStatus,
            ];
        });
    }
}
