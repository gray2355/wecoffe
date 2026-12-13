<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Coffee',
                'description' => 'Minuman berbahan dasar kopi.',
            ],
            [
                'name' => 'Non Coffee',
                'description' => 'Minuman tanpa bahan dasar kopi.',
            ],
            [
                'name' => 'Snack',
                'description' => 'Makanan ringan pendamping minuman.',
            ],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(
                ['name' => $category['name']],
                ['description' => $category['description']]
            );
        }
    }
}
