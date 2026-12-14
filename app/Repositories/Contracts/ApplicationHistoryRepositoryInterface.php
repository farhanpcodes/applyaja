<?php

namespace App\Repositories\Contracts;

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

interface ApplicationHistoryRepositoryInterface
{
    public function append(
        JobApplication $application,
        ?ApplicationStatus $oldStatus,
        ApplicationStatus $newStatus,
    ): ApplicationHistory;

    /**
     * @return Collection<int, ApplicationHistory>
     */
    public function getRecentForUser(User $user, int $limit = 5): Collection;

    public function hasStatusTransitionForUser(User $user): bool;
}
