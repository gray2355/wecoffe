<?php

namespace App\Observers;

use App\Models\Category;
use App\Services\ActivityLogService;
use Illuminate\Support\Arr;

class CategoryObserver
{
    private const AUDITED_FIELDS = [
        'name',
        'description',
    ];

    public function __construct(
        private ActivityLogService $activityLog
    ) {}

    public function created(Category $category): void
    {
        $this->activityLog->record(
            'create',
            $category,
            "Menambahkan kategori {$category->name}",
            [],
            Arr::only(
                $category->getAttributes(),
                self::AUDITED_FIELDS
            )
        );
    }

    public function updated(Category $category): void
    {
        $newValues = Arr::only(
            $category->getChanges(),
            self::AUDITED_FIELDS
        );

        if (empty($newValues)) {
            return;
        }

        $oldValues = Arr::only(
            $category->getRawOriginal(),
            array_keys($newValues)
        );

        $this->activityLog->record(
            'update',
            $category,
            "Mengubah kategori {$category->name}",
            $oldValues,
            $newValues
        );
    }

    public function deleted(Category $category): void
    {
        $this->activityLog->record(
            'delete',
            $category,
            "Menghapus kategori {$category->name}",
            Arr::only(
                $category->getAttributes(),
                self::AUDITED_FIELDS
            ),
            []
        );
    }
}
