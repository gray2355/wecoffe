<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $products = Product::where('is_available', true)->get();

        if ($products->isEmpty()) {
            $this->command->warn('Belum ada produk. Jalankan ProductSeeder terlebih dahulu.');

            return;
        }

        $customers = [
            ['name' => 'Andi Pratama', 'phone' => '081234567801'],
            ['name' => 'Budi Santoso', 'phone' => '081234567802'],
            ['name' => 'Citra Amelia', 'phone' => '081234567803'],
            ['name' => 'Dewi Lestari', 'phone' => '081234567804'],
            ['name' => 'Eko Saputra', 'phone' => '081234567805'],
            ['name' => 'Fitri Handayani', 'phone' => '081234567806'],
            ['name' => 'Gilang Ramadhan', 'phone' => '081234567807'],
            ['name' => 'Hana Putri', 'phone' => '081234567808'],
            ['name' => 'Indra Wijaya', 'phone' => '081234567809'],
            ['name' => 'Joko Susilo', 'phone' => '081234567810'],
        ];

        $statuses = [
            'pending_payment',
            'pending_payment',
            'paid',
            'paid',
            'preparing',
            'preparing',
            'ready',
            'ready',
            'completed',
            'completed',
        ];

        $descriptions = [
            'Pesanan berhasil dibuat dan menunggu pembayaran.',
            'Pembayaran berhasil diverifikasi.',
            'Pesanan sedang disiapkan oleh barista.',
            'Pesanan sudah siap diambil.',
            'Pesanan telah selesai.',
        ];

        DB::transaction(function () use (
            $products,
            $customers,
            $statuses,
            $descriptions
        ) {
            foreach ($customers as $index => $customer) {
                $status = $statuses[$index];

                // Pilih 1-3 produk secara acak
                $selectedProducts = $products
                    ->shuffle()
                    ->take(rand(1, min(3, $products->count())));

                $subtotal = 0;
                $items = [];

                foreach ($selectedProducts as $product) {
                    $quantity = rand(1, 3);
                    $price = (float) $product->price;
                    $itemSubtotal = $price * $quantity;

                    $subtotal += $itemSubtotal;

                    $items[] = [
                        'product' => $product,
                        'quantity' => $quantity,
                        'price' => $price,
                        'subtotal' => $itemSubtotal,
                    ];
                }

                $subtotal = round($subtotal, 2);

                // Pesanan dibuat dengan waktu berbeda
                $createdAt = now()->subDays(rand(0, 6))
                    ->subHours(rand(0, 12));

                $order = Order::create([
                    'order_number' => 'DUMMY-'.now()->format('YmdHis')
                        .'-'.($index + 1),
                    'customer_name' => $customer['name'],
                    'customer_phone' => $customer['phone'],
                    'order_type' => $index % 2 === 0
                        ? 'dine_in'
                        : 'takeaway',
                    'queue_code' => in_array(
                        $status,
                        ['paid', 'preparing', 'ready', 'completed']
                    ) ? 'A'.str_pad($index + 1, 3, '0', STR_PAD_LEFT) : null,
                    'subtotal' => $subtotal,
                    'total' => $subtotal,
                    'notes' => $index % 2 === 0
                        ? 'Pesanan dummy untuk pengujian.'
                        : null,
                    'status' => $status,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                // Simpan detail produk
                foreach ($items as $item) {
                    $order->items()->create([
                        'product_id' => $item['product']->id,
                        'quantity' => $item['quantity'],
                        'price' => $item['price'],
                        'subtotal' => $item['subtotal'],
                    ]);
                }

                // Buat pembayaran
                $paymentStatus = match ($status) {
                    'pending_payment' => 'pending',
                    'cancelled' => 'rejected',
                    default => 'verified',
                };

                $order->payment()->create([
                    'payment_method' => $index % 2 === 0
                        ? 'qris'
                        : 'bank_transfer',
                    'amount' => $subtotal,
                    'payment_status' => $paymentStatus,
                    'verified_at' => $paymentStatus === 'verified'
                        ? $createdAt
                        : null,
                ]);

                // Simpan riwayat status
                $historyStatuses = match ($status) {
                    'pending_payment' => [
                        'pending_payment',
                    ],
                    'paid' => [
                        'pending_payment',
                        'paid',
                    ],
                    'preparing' => [
                        'pending_payment',
                        'paid',
                        'preparing',
                    ],
                    'ready' => [
                        'pending_payment',
                        'paid',
                        'preparing',
                        'ready',
                    ],
                    'completed' => [
                        'pending_payment',
                        'paid',
                        'preparing',
                        'ready',
                        'completed',
                    ],
                    default => [
                        'pending_payment',
                    ],
                };

                foreach ($historyStatuses as $historyIndex => $historyStatus) {
                    $order->statusHistories()->create([
                        'status' => $historyStatus,
                        'description' => $descriptions[
                            min($historyIndex, count($descriptions) - 1)
                        ],
                        'created_at' => $createdAt->copy()
                            ->addMinutes($historyIndex * 10),
                        'updated_at' => $createdAt->copy()
                            ->addMinutes($historyIndex * 10),
                    ]);
                }
            }
        });

        $this->command->info('Berhasil membuat 10 data dummy pesanan WeCoffee.');
    }
}
