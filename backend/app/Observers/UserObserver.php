<?php

namespace App\Observers;

use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Support\Arr;

class UserObserver
{
    private const AUDITED_FIELDS = [
        'name',
        'email',
        'role_id',
    ];

    public function __construct(
        private ActivityLogService $activityLog
    ) {}

    public function created(User $user): void
    {
        $this->activityLog->record(
            'create',
            $user,
            "Menambahkan pengguna {$user->name}",
            [],
            Arr::only(
                $user->getAttributes(),
                self::AUDITED_FIELDS
            )
        );
    }

    public function updated(User $user): void
    {
        $newValues = Arr::only(
            $user->getChanges(),
            self::AUDITED_FIELDS
        );

        $oldValues = Arr::only(
            $user->getRawOriginal(),
            array_keys($newValues)
        );

        if ($user->wasChanged('password')) {
            $oldValues['password_changed'] = false;
            $newValues['password_changed'] = true;
        }

        if (empty($newValues)) {
            return;
        }

        $this->activityLog->record(
            'update',
            $user,
            "Mengubah pengguna {$user->name}",
            $oldValues,
            $newValues
        );
    }

    public function deleted(User $user): void
    {
        $this->activityLog->record(
            'delete',
            $user,
            "Menghapus pengguna {$user->name}",
            Arr::only(
                $user->getAttributes(),
                self::AUDITED_FIELDS
            ),
            []
        );
    }
}
