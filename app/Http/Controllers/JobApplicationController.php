<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStatus;
use App\Http\Requests\Applications\StoreJobApplicationRequest;
use App\Http\Requests\Applications\UpdateJobApplicationRequest;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use App\Services\JobApplicationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class JobApplicationController extends Controller
{
    public function __construct(
        private readonly JobApplicationService $applicationService,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $scope = $request->string('scope', 'active')->toString();
        if (! in_array($scope, ['active', 'closed', 'all'], true)) {
            $scope = 'active';
        }

        $statusParam = $request->query('status');
        $status = is_string($statusParam) && ApplicationStatus::tryFrom($statusParam) !== null
            ? $statusParam
            : null;

        $searchParam = $request->query('search');
        $search = is_string($searchParam) ? trim($searchParam) : '';

        $sort = $request->string('sort', 'updated_desc')->toString();
        if (! in_array($sort, ['updated_desc', 'applied_desc', 'applied_asc'], true)) {
            $sort = 'updated_desc';
        }

        $perPage = $request->integer('per_page', 15);
        if (! in_array($perPage, [10, 15, 25, 50], true)) {
            $perPage = 15;
        }

        $filters = [
            'scope' => $scope,
            'status' => $status,
            'search' => $search !== '' ? $search : null,
            'sort' => $sort,
            'per_page' => $perPage,
        ];

        $paginator = $this->applicationService->paginateForUser($user, $filters);
        $counts = $this->applicationService->getStatusCountsForUser($user);

        return Inertia::render('Applications/Index', [
            'applications' => [
                'data' => collect($paginator->items())->map(
                    static fn (JobApplication $app): array => [
                        'id' => $app->id,
                        'company_name' => $app->company_name,
                        'position_title' => $app->position_title,
                        'location' => $app->location,
                        'job_url' => $app->job_url,
                        'status' => $app->status->value,
                        'applied_at' => $app->applied_at->toDateString(),
                        'interview_at' => $app->interview_at?->toIso8601String(),
                        'notes' => $app->notes,
                        'histories_count' => (int) ($app->histories_count ?? 0),
                        'updated_at' => $app->updated_at?->toIso8601String(),
                    ],
                )->values()->all(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'counts' => [
                'total' => $counts['total'],
                'active' => $counts['active'],
                'closed' => $counts['closed'],
                'breakdown' => $counts['breakdown'],
            ],
            'filters' => [
                'scope' => $scope,
                'status' => $status,
                'search' => $search,
                'sort' => $sort,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function store(StoreJobApplicationRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $application = $this->applicationService->create($user, $request->validated());

        return back()->with('message', "Added {$application->company_name} to your pipeline.");
    }

    public function show(JobApplication $application): Response
    {
        Gate::authorize('view', $application);

        $loaded = $this->applicationService->findWithHistory($application);

        return Inertia::render('Applications/Show', [
            'application' => [
                'id' => $loaded->id,
                'company_name' => $loaded->company_name,
                'position_title' => $loaded->position_title,
                'location' => $loaded->location,
                'job_url' => $loaded->job_url,
                'status' => $loaded->status->value,
                'applied_at' => $loaded->applied_at->toDateString(),
                'interview_at' => $loaded->interview_at?->toIso8601String(),
                'notes' => $loaded->notes,
                'histories_count' => (int) ($loaded->histories_count ?? $loaded->histories->count()),
                'created_at' => $loaded->created_at?->toIso8601String(),
                'updated_at' => $loaded->updated_at?->toIso8601String(),
                'histories' => $loaded->histories->map(
                    static fn (ApplicationHistory $history): array => [
                        'id' => $history->id,
                        'old_status' => $history->old_status?->value,
                        'new_status' => $history->new_status->value,
                        'changed_at' => $history->changed_at->toIso8601String(),
                    ],
                )->values()->all(),
            ],
        ]);
    }

    public function update(UpdateJobApplicationRequest $request, JobApplication $application): RedirectResponse
    {
        Gate::authorize('update', $application);

        $previousStatus = $application->status;
        $updated = $this->applicationService->update($application, $request->validated());

        $message = $previousStatus !== $updated->status
            ? "Status updated to {$updated->status->label()} and logged to history."
            : 'Application details updated.';

        return back()->with('message', $message);
    }

    public function destroy(JobApplication $application): RedirectResponse
    {
        Gate::authorize('delete', $application);

        $companyName = $application->company_name;
        $this->applicationService->delete($application);

        return redirect()
            ->route('applications.index')
            ->with('message', "Removed {$companyName} from your applications.");
    }
}
