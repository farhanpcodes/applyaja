<?php

namespace App\Repositories\Contracts;

use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface JobApplicationRepositoryInterface
{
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
    public function paginateForUser(User $user, array $filters = []): LengthAwarePaginator;

    public function findWithHistory(JobApplication $application): JobApplication;

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(User $user, array $data): JobApplication;

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(JobApplication $application, array $data): JobApplication;

    public function delete(JobApplication $application): void;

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
    public function getStatusCountsForUser(User $user): array;

    /**
     * @return Collection<int, JobApplication>
     */
    public function getActiveInterviewsForUser(User $user, int $limit = 4): Collection;

    public function getTotalCountForUser(User $user): int;
}
