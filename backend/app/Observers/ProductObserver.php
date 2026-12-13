<?php

namespace App\Observers;

use App\Models\Product;
use App\Services\ActivityLogService;
use Illuminate\Support\Arr;

class ProductObserver
{
    private const AUDITED_FIELDS = [
        'name',
        'price',
        'description',
        'category_id',
        'image',
        'is_available',
        'recommendation_tags',
    ];

    public function __construct(
        private ActivityLogService $activityLog
    ) {}

    public function created(Product $product): void
    {
        $this->activityLog->record(
            'create',
            $product,
            "Menambahkan produk {$product->name}",
            [],
            Arr::only(
                $product->getAttributes(),
                self::AUDITED_FIELDS
            )
        );
    }

    public function updated(Product $product): void
    {
        $newValues = Arr::only(
            $product->getChanges(),
            self::AUDITED_FIELDS
        );

        if (empty($newValues)) {
            return;
        }

        $oldValues = Arr::only(
            $product->getRawOriginal(),
            array_keys($newValues)
        );

        $this->activityLog->record(
            'update',
            $product,
            "Mengubah produk {$product->name}",
            $oldValues,
            $newValues
        );
    }

    public function deleted(Product $product): void
    {
        $this->activityLog->record(
            'delete',
            $product,
            "Menghapus produk {$product->name}",
            Arr::only(
                $product->getAttributes(),
                self::AUDITED_FIELDS
            ),
            []
        );
    }
}
