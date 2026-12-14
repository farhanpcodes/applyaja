<?php

namespace App\Repositories\Eloquent;

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use App\Repositories\Contracts\ApplicationHistoryRepositoryInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class EloquentApplicationHistoryRepository implements ApplicationHistoryRepositoryInterface
{
    public function append(
        JobApplication $application,
        ?ApplicationStatus $oldStatus,
        ApplicationStatus $newStatus,
    ): ApplicationHistory {
        return ApplicationHistory::query()->create([
            'job_application_id' => $application->id,
            'old_status' => $oldStatus?->value,
            'new_status' => $newStatus->value,
            'changed_at' => now(),
        ]);
    }

    /**
     * {@inheritDoc}
     */
    public function getRecentForUser(User $user, int $limit = 5): Collection
    {
        return ApplicationHistory::query()
            ->whereHas('jobApplication', function (Builder $query) use ($user): void {
                $query->where('user_id', $user->id);
            })
            ->with('jobApplication')
            ->orderByDesc('changed_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    public function hasStatusTransitionForUser(User $user): bool
    {
        return ApplicationHistory::query()
            ->whereNotNull('old_status')
            ->whereHas('jobApplication', function (Builder $query) use ($user): void {
                $query->where('user_id', $user->id);
            })
            ->exists();
    }
}
