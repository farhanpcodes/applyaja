<?php

use App\Enums\ApplicationStatus;
use App\Models\JobApplication;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('user can create application with atomic initial audit history', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('applications.store'), [
            'company_name' => 'Shopee Indonesia',
            'position_title' => 'Junior Laravel Developer',
            'location' => 'Jakarta (Hybrid)',
            'job_url' => 'https://careers.shopee.co.id/job/9284',
            'status' => 'applied',
            'applied_at' => '2026-03-12',
            'notes' => 'Referred by alumni.',
        ])
        ->assertRedirect()
        ->assertSessionHas('message');

    $application = JobApplication::query()->where('user_id', $user->id)->firstOrFail();

    expect($application->company_name)->toBe('Shopee Indonesia')
        ->and($application->location)->toBe('Jakarta (Hybrid)')
        ->and($application->status)->toBe(ApplicationStatus::Applied);

    $this->assertDatabaseHas('application_history', [
        'job_application_id' => $application->id,
        'old_status' => null,
        'new_status' => 'applied',
    ]);
});

test('application validation rejects invalid enum and url', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('applications.store'), [
            'company_name' => '',
            'position_title' => 'Engineer',
            'job_url' => 'not-a-valid-url',
            'status' => 'invalid_status',
            'applied_at' => '2026-03-12',
        ])
        ->assertSessionHasErrors(['company_name', 'job_url', 'status']);
});

test('status transitions append strict immutable history without deleting prior rows', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('applications.store'), [
        'company_name' => 'GoTo Financial',
        'position_title' => 'Backend Engineer',
        'status' => 'applied',
        'applied_at' => '2026-03-05',
    ]);

    $application = JobApplication::query()->firstOrFail();

    // Transition applied -> screening
    $this->actingAs($user)
        ->patch(route('applications.update', $application), [
            'status' => 'screening',
        ])
        ->assertRedirect();

    // Update notes only (no status change -> no new history row)
    $this->actingAs($user)
        ->patch(route('applications.update', $application), [
            'notes' => 'HR screen went well.',
        ])
        ->assertRedirect();

    // Transition back screening -> applied (appends a 3rd row rather than deleting)
    $this->actingAs($user)
        ->patch(route('applications.update', $application), [
            'status' => 'applied',
        ])
        ->assertRedirect();

    expect($application->histories()->count())->toBe(3);

    $this->actingAs($user)
        ->get(route('applications.show', $application))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Applications/Show')
            ->has('application.histories', 3)
            ->where('application.histories.0.old_status', 'screening')
            ->where('application.histories.0.new_status', 'applied')
        );
});

test('applications index supports scope, status, case-insensitive search including location, and sorting', function () {
    $user = User::factory()->create();

    $activeMatch = JobApplication::factory()->for($user)->create([
        'company_name' => 'Tokopedia',
        'position_title' => 'Frontend Engineer',
        'location' => 'Bandung (Remote)',
        'status' => ApplicationStatus::Interview,
        'applied_at' => '2026-03-01',
    ]);

    $closedApp = JobApplication::factory()->for($user)->create([
        'company_name' => 'Bibit.id',
        'position_title' => 'Fullstack Dev',
        'location' => 'Jakarta',
        'status' => ApplicationStatus::Rejected,
        'applied_at' => '2026-02-20',
    ]);

    // Default active scope excludes closed
    $this->actingAs($user)
        ->get(route('applications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Applications/Index')
            ->has('applications.data', 1)
            ->where('applications.data.0.id', $activeMatch->id)
        );

    // Search by location (case-insensitive)
    $this->actingAs($user)
        ->get(route('applications.index', ['search' => 'bandung']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('applications.data', 1)
            ->where('applications.data.0.id', $activeMatch->id)
        );

    // Closed scope shows archived/closed
    $this->actingAs($user)
        ->get(route('applications.index', ['scope' => 'closed']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('applications.data', 1)
            ->where('applications.data.0.id', $closedApp->id)
        );
});

test('user can delete own application and cascades history', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('applications.store'), [
        'company_name' => 'Traveloka',
        'position_title' => 'Product Engineer',
        'status' => 'applied',
        'applied_at' => '2026-03-10',
    ]);

    $application = JobApplication::query()->firstOrFail();

    $this->actingAs($user)
        ->delete(route('applications.destroy', $application))
        ->assertRedirect(route('applications.index'));

    $this->assertDatabaseMissing('job_applications', ['id' => $application->id]);
    $this->assertDatabaseMissing('application_history', ['job_application_id' => $application->id]);
});

test('cross-user access returns 403 forbidden inertia page and missing resource returns 404', function () {
    $owner = User::factory()->create();
    $intruder = User::factory()->create();
    $application = JobApplication::factory()->for($owner)->create();

    $this->actingAs($intruder)
        ->get(route('applications.show', $application))
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page->component('Errors/Forbidden'));

    $this->actingAs($intruder)
        ->patch(route('applications.update', $application), ['status' => 'hired'])
        ->assertForbidden();

    $this->actingAs($intruder)
        ->delete(route('applications.destroy', $application))
        ->assertForbidden();

    $this->actingAs($owner)
        ->get('/applications/999999')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('Errors/NotFound'));
});
