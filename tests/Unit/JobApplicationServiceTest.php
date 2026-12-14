<?php

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use App\Repositories\Contracts\ApplicationHistoryRepositoryInterface;
use App\Repositories\Contracts\JobApplicationRepositoryInterface;
use App\Services\JobApplicationService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

uses(TestCase::class);

test('create wraps persistence in a transaction and appends initial history', function () {
    $user = new User;
    $user->id = 1;

    $createdApplication = new JobApplication([
        'user_id' => 1,
        'company_name' => 'GoTo Financial',
        'position_title' => 'Backend Engineer',
        'status' => ApplicationStatus::Applied,
        'applied_at' => '2026-03-10',
    ]);
    $createdApplication->id = 42;

    $appRepo = Mockery::mock(JobApplicationRepositoryInterface::class);
    $historyRepo = Mockery::mock(ApplicationHistoryRepositoryInterface::class);

    DB::shouldReceive('transaction')
        ->once()
        ->andReturnUsing(static fn (callable $callback): mixed => $callback());

    $appRepo->shouldReceive('create')
        ->once()
        ->with($user, Mockery::on(static fn (array $data): bool => $data['company_name'] === 'GoTo Financial'
            && $data['status'] === ApplicationStatus::Applied))
        ->andReturn($createdApplication);

    $historyRepo->shouldReceive('append')
        ->once()
        ->with($createdApplication, null, ApplicationStatus::Applied)
        ->andReturn(new ApplicationHistory);

    $service = new JobApplicationService($appRepo, $historyRepo);
    $result = $service->create($user, [
        'company_name' => 'GoTo Financial',
        'position_title' => 'Backend Engineer',
        'status' => 'applied',
        'applied_at' => '2026-03-10',
    ]);

    expect($result)->toBe($createdApplication);
});

test('update appends history only when status changes', function () {
    $existing = new JobApplication([
        'company_name' => 'Tokopedia',
        'status' => ApplicationStatus::Screening,
    ]);
    $existing->id = 10;

    $updatedSame = new JobApplication([
        'company_name' => 'Tokopedia Updated',
        'status' => ApplicationStatus::Screening,
    ]);
    $updatedSame->id = 10;

    $updatedChanged = new JobApplication([
        'company_name' => 'Tokopedia Updated',
        'status' => ApplicationStatus::Interview,
    ]);
    $updatedChanged->id = 10;

    $appRepo = Mockery::mock(JobApplicationRepositoryInterface::class);
    $historyRepo = Mockery::mock(ApplicationHistoryRepositoryInterface::class);

    DB::shouldReceive('transaction')
        ->twice()
        ->andReturnUsing(static fn (callable $callback): mixed => $callback());

    $appRepo->shouldReceive('update')
        ->once()
        ->with($existing, ['company_name' => 'Tokopedia Updated'])
        ->andReturn($updatedSame);

    $appRepo->shouldReceive('update')
        ->once()
        ->with($existing, ['status' => ApplicationStatus::Interview])
        ->andReturn($updatedChanged);

    $historyRepo->shouldReceive('append')
        ->once()
        ->with($updatedChanged, ApplicationStatus::Screening, ApplicationStatus::Interview)
        ->andReturn(new ApplicationHistory);

    $service = new JobApplicationService($appRepo, $historyRepo);

    $service->update($existing, ['company_name' => 'Tokopedia Updated']);
    $service->update($existing, ['status' => 'interview']);
});

test('dashboard summary computes response rate and handles zero applications', function () {
    $user = new User;
    $user->id = 7;

    $appRepo = Mockery::mock(JobApplicationRepositoryInterface::class);
    $historyRepo = Mockery::mock(ApplicationHistoryRepositoryInterface::class);

    $appRepo->shouldReceive('getStatusCountsForUser')
        ->once()
        ->with($user)
        ->andReturn([
            'total' => 0,
            'active' => 0,
            'closed' => 0,
            'added_this_week' => 0,
            'interviews_scheduled_soon' => 0,
            'breakdown' => [
                'applied' => 0,
                'screening' => 0,
                'interview' => 0,
                'offering' => 0,
                'hired' => 0,
                'rejected' => 0,
                'withdrawn' => 0,
            ],
        ]);

    $historyRepo->shouldReceive('getRecentForUser')->once()->with($user, 5)->andReturn(new Collection);
    $historyRepo->shouldReceive('hasStatusTransitionForUser')->once()->with($user)->andReturn(false);
    $appRepo->shouldReceive('getActiveInterviewsForUser')->once()->with($user, 4)->andReturn(new Collection);

    $service = new JobApplicationService($appRepo, $historyRepo);
    $emptySummary = $service->getDashboardSummary($user);

    expect($emptySummary['kpis']['response_rate'])->toBeNull();

    $appRepo->shouldReceive('getStatusCountsForUser')
        ->once()
        ->with($user)
        ->andReturn([
            'total' => 10,
            'active' => 7,
            'closed' => 3,
            'added_this_week' => 2,
            'interviews_scheduled_soon' => 1,
            'breakdown' => [
                'applied' => 3,
                'screening' => 1,
                'interview' => 2,
                'offering' => 1,
                'hired' => 1,
                'rejected' => 2,
                'withdrawn' => 0,
            ],
        ]);

    $historyRepo->shouldReceive('getRecentForUser')->once()->with($user, 5)->andReturn(new Collection);
    $historyRepo->shouldReceive('hasStatusTransitionForUser')->once()->with($user)->andReturn(true);
    $appRepo->shouldReceive('getActiveInterviewsForUser')->once()->with($user, 4)->andReturn(new Collection);

    $populated = $service->getDashboardSummary($user);

    expect($populated['kpis']['response_rate'])->toBe(20)
        ->and($populated['kpis']['active_apps'])->toBe(7)
        ->and($populated['kpis']['interviews'])->toBe(2)
        ->and($populated['kpis']['offerings'])->toBe(1);
});
