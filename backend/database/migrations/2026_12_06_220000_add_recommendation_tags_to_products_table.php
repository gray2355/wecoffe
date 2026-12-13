<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->json('recommendation_tags')->nullable();
        });
        $tags = ['Americano' => ['kuat', 'pahit'], 'Cappuccino' => ['creamy', 'kuat'], 'Cafe Latte' => ['creamy', 'ringan'], 'Caramel Latte' => ['manis', 'creamy'], 'Vanilla Latte' => ['manis', 'creamy'], 'Matcha Latte' => ['matcha', 'creamy'], 'Chocolate' => ['cokelat', 'manis'], 'Strawberry Milk' => ['buah', 'menyegarkan', 'manis'], 'Red Velvet' => ['manis', 'creamy', 'cokelat'], 'French Fries' => ['gurih', 'renyah'], 'Chicken Nugget' => ['gurih', 'renyah'], 'Chicken Sandwich' => ['gurih', 'mengenyangkan'], 'Chocolate Croissant' => ['manis', 'cokelat'], 'Chocolate Cake' => ['manis', 'cokelat'], 'Roti Bakar' => ['manis', 'gurih']];
        foreach ($tags as $name => $values) {
            DB::table('products')->where('name', $name)->update(['recommendation_tags' => json_encode($values)]);
        }
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('recommendation_tags');
        });
    }
};
