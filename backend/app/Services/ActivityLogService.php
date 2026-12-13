<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class ActivityLogService
{
    public function record(
        string $action,
        Model $model,
        string $description,
        array $oldValues = [],
        array $newValues = [],
        ?User $actor = null
    ): void {
        $user = $actor ?? auth()->user();

        if (! $user || $user->role?->name !== 'Admin') {
            return;
        }

        ActivityLog::create([
            'user_id' => $user->id,
            'user_name' => $user->name,
            'action' => $action,
            'subject_type' => class_basename($model),
            'subject_id' => $model->getKey(),
            'description' => $description,
            'old_values' => $oldValues,
            'new_values' => $newValues,
        ]);
    }
}
