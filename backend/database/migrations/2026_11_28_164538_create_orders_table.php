<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            $table->string('order_number')->unique();

            // Informasi pelanggan
            $table->string('customer_name');
            $table->string('customer_phone');

            // Jenis pesanan
            $table->enum('order_type', ['dine_in', 'takeaway']);
            $table->string('table_number')->nullable();

            // Nomor antrean diberikan setelah pembayaran diverifikasi
            $table->unsignedInteger('queue_number')->nullable();

            // Informasi transaksi
            $table->decimal('subtotal', 12, 2);
            $table->decimal('total', 12, 2);

            $table->text('notes')->nullable();

            // Status pesanan
            $table->enum('status', [
                'pending_payment',
                'paid',
                'preparing',
                'ready',
                'completed',
                'cancelled',
            ])->default('pending_payment');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
