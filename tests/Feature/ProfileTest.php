<?php

use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('profile page renders with stats', function () {
    $user = User::factory()->create();
    JobApplication::factory()->for($user)->interview()->create();
    JobApplication::factory()->for($user)->offering()->create();

    $this->actingAs($user)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Profile/Edit')
            ->where('stats.total_applications', 2)
            ->where('stats.interviews', 1)
            ->where('stats.offerings', 1)
        );
});

test('user can update profile and upload or reset avatar with priority fallback', function () {
    Storage::fake('public');

    $user = User::factory()->googleOnly(
        googleId: 'g-12345',
        avatarUrl: 'https://lh3.googleusercontent.com/original-google.png',
    )->create([
        'name' => 'Farhan Lama',
        'email' => 'farhan@gmail.com',
    ]);

    // Initially resolves to Google avatar
    expect($user->resolvedAvatarUrl())->toBe('https://lh3.googleusercontent.com/original-google.png');

    $file = UploadedFile::fake()->image('photo.png', 200, 200);

    $this->actingAs($user)
        ->post(route('profile.update'), [
            'name' => 'Farhan Baru',
            'email' => 'attempted-override@gmail.com',
            'avatar' => $file,
        ])
        ->assertRedirect();

    $user->refresh();

    // Name updated, email locked for Google-connected user, custom avatar stored
    expect($user->name)->toBe('Farhan Baru')
        ->and($user->email)->toBe('farhan@gmail.com')
        ->and($user->avatar_path)->not->toBeNull();

    Storage::disk('public')->assertExists((string) $user->avatar_path);
    expect($user->resolvedAvatarUrl())->toContain('/storage/');

    // Reset avatar falls back to Google avatar URL
    $storedPath = (string) $user->avatar_path;

    $this->actingAs($user)
        ->delete(route('profile.avatar.destroy'))
        ->assertRedirect();

    $user->refresh();
    Storage::disk('public')->assertMissing($storedPath);
    expect($user->avatar_path)->toBeNull()
        ->and($user->resolvedAvatarUrl())->toBe('https://lh3.googleusercontent.com/original-google.png');
});

test('user can update password', function () {
    $user = User::factory()->create(['password' => 'old-password-123']);

    $this->actingAs($user)
        ->put(route('password.update'), [
            'current_password' => 'wrong-current',
            'password' => 'new-password-456',
            'password_confirmation' => 'new-password-456',
        ])
        ->assertSessionHasErrors('current_password');

    $this->actingAs($user)
        ->put(route('password.update'), [
            'current_password' => 'old-password-123',
            'password' => 'new-password-456',
            'password_confirmation' => 'new-password-456',
        ])
        ->assertRedirect()
        ->assertSessionHas('message');

    expect(Hash::check('new-password-456', (string) $user->fresh()->password))->toBeTrue();
});

test('account deletion requires exact DELETE confirmation uniformly for all accounts', function () {
    $googleUser = User::factory()->googleOnly()->create();
    $application = JobApplication::factory()->for($googleUser)->create();

    $this->actingAs($googleUser)
        ->delete(route('profile.destroy'), [
            'confirmation' => 'delete',
        ])
        ->assertSessionHasErrors('confirmation');

    $this->assertDatabaseHas('users', ['id' => $googleUser->id]);

    $this->actingAs($googleUser)
        ->delete(route('profile.destroy'), [
            'confirmation' => 'DELETE',
        ])
        ->assertRedirect(route('login'));

    $this->assertGuest();
    $this->assertDatabaseMissing('users', ['id' => $googleUser->id]);
    $this->assertDatabaseMissing('job_applications', ['id' => $application->id]);
});
