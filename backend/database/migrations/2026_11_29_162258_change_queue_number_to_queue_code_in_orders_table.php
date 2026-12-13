<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement(
            'ALTER TABLE orders CHANGE queue_number queue_code VARCHAR(10) NULL'
        );
    }

    public function down(): void
    {
        DB::statement(
            'ALTER TABLE orders CHANGE queue_code queue_number INT UNSIGNED NULL'
        );
    }
};
