<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use App\Repositories\Contracts\ApplicationHistoryRepositoryInterface;
use App\Repositories\Contracts\JobApplicationRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class JobApplicationService
{
    public function __construct(
        private readonly JobApplicationRepositoryInterface $applicationRepository,
        private readonly ApplicationHistoryRepositoryInterface $historyRepository,
    ) {}

    /**
     * @return array{
     *     kpis: array{
     *         active_apps: int,
     *         added_this_week: int,
     *         interviews: int,
     *         interviews_scheduled_soon: int,
     *         offerings: int,
     *         response_rate: int|null,
     *         total: int,
     *         closed: int
     *     },
     *     breakdown: array<string, int>,
     *     recent_transitions: Collection<int, ApplicationHistory>,
     *     active_interviews: Collection<int, JobApplication>,
     *     has_status_transition: bool
     * }
     */
    public function getDashboardSummary(User $user): array
    {
        $counts = $this->applicationRepository->getStatusCountsForUser($user);
        $interviewsCount = $counts['breakdown'][ApplicationStatus::Interview->value] ?? 0;
        $offeringsCount = $counts['breakdown'][ApplicationStatus::Offering->value] ?? 0;
        $totalCount = $counts['total'];

        $responseRate = $totalCount === 0
            ? null
            : (int) round(($interviewsCount / $totalCount) * 100);

        return [
            'kpis' => [
                'active_apps' => $counts['active'],
                'added_this_week' => $counts['added_this_week'],
                'interviews' => $interviewsCount,
                'interviews_scheduled_soon' => $counts['interviews_scheduled_soon'],
                'offerings' => $offeringsCount,
                'response_rate' => $responseRate,
                'total' => $totalCount,
                'closed' => $counts['closed'],
            ],
            'breakdown' => $counts['breakdown'],
            'recent_transitions' => $this->historyRepository->getRecentForUser($user, 5),
            'active_interviews' => $this->applicationRepository->getActiveInterviewsForUser($user, 4),
            'has_status_transition' => $this->historyRepository->hasStatusTransitionForUser($user),
        ];
    }

    /**
     * @param  array{
     *     scope?: string|null,
     *     status?: string|null,
     *     search?: string|null,
     *     sort?: string|null,
     *     per_page?: int|null
     * }  $filters
     * @return LengthAwarePaginator<int, JobApplication>
     */
    public function paginateForUser(User $user, array $filters = []): LengthAwarePaginator
    {
        return $this->applicationRepository->paginateForUser($user, $filters);
    }

    /**
     * @return array{
     *     total: int,
     *     active: int,
     *     closed: int,
     *     added_this_week: int,
     *     interviews_scheduled_soon: int,
     *     breakdown: array<string, int>
     * }
     */
    public function getStatusCountsForUser(User $user): array
    {
        return $this->applicationRepository->getStatusCountsForUser($user);
    }

    public function getTotalCountForUser(User $user): int
    {
        return $this->applicationRepository->getTotalCountForUser($user);
    }

    public function findWithHistory(JobApplication $application): JobApplication
    {
        return $this->applicationRepository->findWithHistory($application);
    }

    /**
     * Atomically create a job application and record its initial immutable history entry.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(User $user, array $data): JobApplication
    {
        return DB::transaction(function () use ($user, $data): JobApplication {
            $status = $data['status'] instanceof ApplicationStatus
                ? $data['status']
                : ApplicationStatus::from((string) ($data['status'] ?? ApplicationStatus::Applied->value));

            $application = $this->applicationRepository->create($user, [
                ...$data,
                'status' => $status,
            ]);

            $this->historyRepository->append($application, null, $status);

            return $application;
        });
    }

    /**
     * Atomically update a job application and append an immutable history entry when status changes.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(JobApplication $application, array $data): JobApplication
    {
        return DB::transaction(function () use ($application, $data): JobApplication {
            $oldStatus = $application->status;

            if (isset($data['status']) && ! $data['status'] instanceof ApplicationStatus) {
                $data['status'] = ApplicationStatus::from((string) $data['status']);
            }

            $updated = $this->applicationRepository->update($application, $data);

            if ($oldStatus !== $updated->status) {
                $this->historyRepository->append($updated, $oldStatus, $updated->status);
            }

            return $updated;
        });
    }

    public function delete(JobApplication $application): void
    {
        $this->applicationRepository->delete($application);
    }
}
