<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('order_id')
                ->unique()
                ->constrained('orders')
                ->cascadeOnDelete();

            $table->enum('payment_method', [
                'qris',
                'bank_transfer',
            ]);

            $table->decimal('amount', 12, 2);

            $table->enum('payment_status', [
                'pending',
                'verified',
                'rejected',
            ])->default('pending');

            // Bukti pembayaran dari pelanggan
            $table->string('proof_image')->nullable();

            // Waktu pembayaran diverifikasi admin
            $table->timestamp('verified_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
