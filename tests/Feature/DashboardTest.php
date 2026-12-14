<?php

use App\Enums\ApplicationStatus;
use App\Models\JobApplication;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('dashboard computes KPIs, excludes closed apps from active count, and isolates users', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    // User applications: 4 active (1 applied, 1 screening, 2 interview, 0 offering -> wait let's add 1 offering) + 1 rejected = 6 total
    JobApplication::factory()->for($user)->status(ApplicationStatus::Applied)->create();
    JobApplication::factory()->for($user)->status(ApplicationStatus::Screening)->create();

    $laterInterview = JobApplication::factory()->for($user)->create([
        'company_name' => 'Midtrans',
        'status' => ApplicationStatus::Interview,
        'interview_at' => now()->addDays(5),
    ]);

    $soonerInterview = JobApplication::factory()->for($user)->create([
        'company_name' => 'GoTo Financial',
        'status' => ApplicationStatus::Interview,
        'interview_at' => now()->addDays(1),
    ]);

    $unscheduledInterview = JobApplication::factory()->for($user)->create([
        'company_name' => 'Xendit',
        'status' => ApplicationStatus::Interview,
        'interview_at' => null,
    ]);

    JobApplication::factory()->for($user)->offering()->create();
    JobApplication::factory()->for($user)->closed(ApplicationStatus::Rejected)->create();

    // Another user's data must never bleed into KPIs
    JobApplication::factory()->for($otherUser)->count(5)->interview()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('kpis.active_apps', 6)
            ->where('kpis.closed', 1)
            ->where('kpis.total', 7)
            ->where('kpis.interviews', 3)
            ->where('kpis.interviews_scheduled_soon', 2)
            ->where('kpis.offerings', 1)
            ->where('kpis.response_rate', 43)
            ->where('activeInterviews.0.id', $soonerInterview->id)
            ->where('activeInterviews.1.id', $laterInterview->id)
            ->where('activeInterviews.2.id', $unscheduledInterview->id)
        );
});

test('dashboard shows null response rate for empty user workspace', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('kpis.total', 0)
            ->where('kpis.response_rate', null)
        );
});
