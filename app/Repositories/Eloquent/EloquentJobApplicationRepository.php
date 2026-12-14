<?php

namespace App\Repositories\Eloquent;

use App\Enums\ApplicationStatus;
use App\Models\JobApplication;
use App\Models\User;
use App\Repositories\Contracts\JobApplicationRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class EloquentJobApplicationRepository implements JobApplicationRepositoryInterface
{
    /**
     * {@inheritDoc}
     */
    public function paginateForUser(User $user, array $filters = []): LengthAwarePaginator
    {
        $query = JobApplication::query()
            ->where('user_id', $user->id)
            ->withCount('histories');

        $statusFilter = $filters['status'] ?? null;
        $scopeFilter = $filters['scope'] ?? 'active';

        if (is_string($statusFilter) && $statusFilter !== '' && ApplicationStatus::tryFrom($statusFilter) !== null) {
            $query->where('status', $statusFilter);
        } elseif ($scopeFilter === 'closed') {
            $query->whereIn('status', ApplicationStatus::closedValues());
        } elseif ($scopeFilter === 'active') {
            $query->whereIn('status', ApplicationStatus::activeValues());
        }

        $search = isset($filters['search']) ? trim((string) $filters['search']) : '';

        if ($search !== '') {
            $driver = DB::connection()->getDriverName();
            $pattern = '%'.$search.'%';

            $query->where(function (Builder $subQuery) use ($driver, $pattern): void {
                if ($driver === 'pgsql') {
                    $subQuery
                        ->where('company_name', 'ilike', $pattern)
                        ->orWhere('position_title', 'ilike', $pattern)
                        ->orWhere('location', 'ilike', $pattern);
                } else {
                    $lowerPattern = mb_strtolower($pattern);
                    $subQuery
                        ->whereRaw('LOWER(company_name) LIKE ?', [$lowerPattern])
                        ->orWhereRaw('LOWER(position_title) LIKE ?', [$lowerPattern])
                        ->orWhereRaw('LOWER(COALESCE(location, \'\')) LIKE ?', [$lowerPattern]);
                }
            });
        }

        $sort = $filters['sort'] ?? 'updated_desc';

        match ($sort) {
            'applied_desc' => $query->orderByDesc('applied_at')->orderByDesc('id'),
            'applied_asc' => $query->orderBy('applied_at')->orderBy('id'),
            default => $query->orderByDesc('updated_at')->orderByDesc('id'),
        };

        $perPage = (int) ($filters['per_page'] ?? 15);
        if (! in_array($perPage, [10, 15, 25, 50], true)) {
            $perPage = 15;
        }

        return $query->paginate($perPage)->withQueryString();
    }

    public function findWithHistory(JobApplication $application): JobApplication
    {
        return $application->load('histories')->loadCount('histories');
    }

    /**
     * {@inheritDoc}
     */
    public function create(User $user, array $data): JobApplication
    {
        return JobApplication::query()->create([
            ...$data,
            'user_id' => $user->id,
        ]);
    }

    /**
     * {@inheritDoc}
     */
    public function update(JobApplication $application, array $data): JobApplication
    {
        $application->update($data);

        return $application->refresh();
    }

    public function delete(JobApplication $application): void
    {
        $application->delete();
    }

    /**
     * {@inheritDoc}
     */
    public function getStatusCountsForUser(User $user): array
    {
        $rawCounts = JobApplication::query()
            ->where('user_id', $user->id)
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $breakdown = [];
        foreach (ApplicationStatus::cases() as $case) {
            $breakdown[$case->value] = (int) ($rawCounts[$case->value] ?? 0);
        }

        $active = array_sum(array_map(
            static fn (string $value): int => $breakdown[$value] ?? 0,
            ApplicationStatus::activeValues(),
        ));

        $closed = array_sum(array_map(
            static fn (string $value): int => $breakdown[$value] ?? 0,
            ApplicationStatus::closedValues(),
        ));

        $total = $active + $closed;

        $addedThisWeek = JobApplication::query()
            ->where('user_id', $user->id)
            ->where('created_at', '>=', now()->startOfWeek())
            ->count();

        $interviewsScheduledSoon = JobApplication::query()
            ->where('user_id', $user->id)
            ->where('status', ApplicationStatus::Interview->value)
            ->whereNotNull('interview_at')
            ->where('interview_at', '>=', now())
            ->count();

        return [
            'total' => $total,
            'active' => $active,
            'closed' => $closed,
            'added_this_week' => $addedThisWeek,
            'interviews_scheduled_soon' => $interviewsScheduledSoon,
            'breakdown' => $breakdown,
        ];
    }

    /**
     * {@inheritDoc}
     */
    public function getActiveInterviewsForUser(User $user, int $limit = 4): Collection
    {
        return JobApplication::query()
            ->where('user_id', $user->id)
            ->where('status', ApplicationStatus::Interview->value)
            ->orderByRaw('CASE WHEN interview_at IS NULL THEN 1 ELSE 0 END ASC')
            ->orderBy('interview_at')
            ->orderByDesc('updated_at')
            ->limit($limit)
            ->get();
    }

    public function getTotalCountForUser(User $user): int
    {
        return JobApplication::query()
            ->where('user_id', $user->id)
            ->count();
    }
}
