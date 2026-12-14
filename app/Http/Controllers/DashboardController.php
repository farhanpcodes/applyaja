<?php

namespace App\Http\Controllers;

use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use App\Services\JobApplicationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly JobApplicationService $applicationService,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $summary = $this->applicationService->getDashboardSummary($user);

        return Inertia::render('Dashboard', [
            'kpis' => $summary['kpis'],
            'breakdown' => $summary['breakdown'],
            'hasStatusTransition' => $summary['has_status_transition'],
            'recentTransitions' => $summary['recent_transitions']->map(
                static function (ApplicationHistory $history): array {
                    $app = $history->jobApplication;

                    return [
                        'id' => $history->id,
                        'job_application_id' => $history->job_application_id,
                        'company_name' => $app !== null ? $app->company_name : '',
                        'position_title' => $app !== null ? $app->position_title : '',
                        'old_status' => $history->old_status?->value,
                        'new_status' => $history->new_status->value,
                        'changed_at' => $history->changed_at->toIso8601String(),
                    ];
                },
            )->values()->all(),
            'activeInterviews' => $summary['active_interviews']->map(
                static fn (JobApplication $app): array => [
                    'id' => $app->id,
                    'company_name' => $app->company_name,
                    'position_title' => $app->position_title,
                    'location' => $app->location,
                    'interview_at' => $app->interview_at?->toIso8601String(),
                    'notes' => $app->notes,
                ],
            )->values()->all(),
        ]);
    }
}
