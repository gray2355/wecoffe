<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        // 5 produk per kategori. Foto ada di storage/app/public/products.
        $products = [
            // ---------- Coffee ----------
            ['Coffee', 'Americano', 'Espresso dengan tambahan air, disajikan dingin. Rasa kopi kuat dan bersih.', 18000, 'products/yGfBusfZBgcvdRkzy5ju4FJn7PcUz3U8SgemndPV.jpg', ['kuat', 'pahit']],
            ['Coffee', 'Cappuccino', 'Espresso dengan susu panas dan foam tebal.', 22000, 'products/I6wWNcR6IhssXHdhR7apjxEf3yxfHwObMthkNZ9t.jpg', ['creamy', 'kuat']],
            ['Coffee', 'Cafe Latte', 'Espresso dengan susu steamed yang lembut, rasa kopi lebih ringan.', 22000, 'products/myG7hCLAWvc3houfDcaXNOPZo4UFl3ASJj193FRv.jpg', ['creamy', 'ringan']],
            ['Coffee', 'Caramel Latte', 'Es kopi susu dengan sirup karamel yang manis.', 25000, 'products/YCQUB5yKZlAsdoAQTxYR30yteXbBymdauridpcnH.jpg', ['manis', 'creamy']],
            ['Coffee', 'Vanilla Latte', 'Es kopi susu dengan vanila dan cold foam di atasnya.', 25000, 'products/CHYTgbwfLPuE8LGdFSEsy2GCVbyRV2IyN28eS773.jpg', ['manis', 'creamy']],

            // ---------- Non Coffee ----------
            ['Non Coffee', 'Matcha Latte', 'Matcha Jepang dengan susu dan whipped cream.', 25000, 'products/kZMB8o29AzNSqEW8XwzIDoVTjBj2dKgo3wlGaGkY.jpg', ['matcha', 'creamy']],
            ['Non Coffee', 'Chocolate', 'Minuman cokelat pekat dengan susu.', 22000, 'products/ZzE5f0ZFKpjuJvMZmDhrwjQDNF7XHw6FQSCPkgB9.jpg', ['cokelat', 'manis']],
            ['Non Coffee', 'Strawberry Milk', 'Susu segar dengan potongan dan selai stroberi.', 23000, 'products/rqcK9HCUlnF9Z8Ve30RvBwyhlhxCwAtvTcUGjShK.jpg', ['buah', 'menyegarkan', 'manis']],
            ['Non Coffee', 'Red Velvet', 'Minuman red velvet dengan susu, manis dan creamy.', 24000, 'products/DQE8S1vL4JcsRm0DEx60FBaoeryylQOV09d5xfGe.jpg', ['manis', 'creamy', 'cokelat']],
            ['Non Coffee', 'Lemon Tea', 'Teh dingin dengan perasan lemon segar.', 15000, 'products/lemon-tea.jpg', ['buah', 'menyegarkan']],

            // ---------- Snack ----------
            ['Snack', 'French Fries', 'Kentang goreng renyah dengan saus tomat.', 15000, 'products/5wn0lAA1umLNtToD2fPq99dhHY3gzrBgmRwBfz2F.jpg', ['gurih', 'renyah']],
            ['Snack', 'Chicken Nugget', 'Nugget ayam goreng renyah dengan saus.', 18000, 'products/6wiwJk8lHfjkq7skt8BdXMHrJKPJFl3uENSDoYEr.jpg', ['gurih', 'renyah']],
            ['Snack', 'Chicken Sandwich', 'Roti panggang isi ayam, keju, dan sayuran.', 25000, 'products/p2GME5C9WrBohY6gABjbZDGtUYGXBr0vfx3EVwHO.jpg', ['gurih', 'mengenyangkan']],
            ['Snack', 'Chocolate Croissant', 'Croissant renyah dengan siraman cokelat.', 22000, 'products/iz8z2m1FEOoPibRJXspoXGdXc0gOYPapJo4SFFdQ.jpg', ['manis', 'cokelat']],
            ['Snack', 'Chocolate Cake', 'Sepotong kue cokelat lembut berlapis ganache.', 24000, 'products/PnnvAtVOfupFYGcFbjg4ZlncxBf09fZH68Pdb1dJ.jpg', ['manis', 'cokelat']],
        ];

        foreach ($products as [$categoryName, $name, $description, $price, $image, $tags]) {
            $category = Category::where('name', $categoryName)->firstOrFail();

            Product::withTrashed()->updateOrCreate(
                ['category_id' => $category->id, 'name' => $name],
                [
                    'description' => $description,
                    'price' => $price,
                    'image' => $image,
                    'is_available' => true,
                    'recommendation_tags' => $tags,
                    'deleted_at' => null,
                ]
            );
        }
    }
}
