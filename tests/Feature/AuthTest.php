<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Socialite\Contracts\Provider as SocialiteProvider;
use Laravel\Socialite\Contracts\User as SocialiteUser;
use Laravel\Socialite\Facades\Socialite;

test('login page renders via inertia', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Auth/Login'));
});

test('user can sign in and sign out', function () {
    $user = User::factory()->create([
        'password' => 'secret-pass-123',
    ]);

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'secret-pass-123',
    ])->assertRedirect(route('dashboard'));

    $this->assertAuthenticatedAs($user);

    $this->post(route('logout'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

test('login fails with generic error and rate limits after 5 attempts', function () {
    $user = User::factory()->create();

    for ($i = 0; $i < 5; $i++) {
        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');
    }

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertStatus(429);
});

test('user can register and verify email', function () {
    Notification::fake();

    $response = $this->post(route('register.store'), [
        'name' => 'Farhan Pratama',
        'email' => 'farhan@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertRedirect(route('verification.notice'));
    $this->assertAuthenticated();

    $user = User::query()->where('email', 'farhan@example.com')->firstOrFail();
    expect($user->hasVerifiedEmail())->toBeFalse();

    Notification::assertSentTo($user, VerifyEmail::class);

    // Unverified user is redirected from dashboard to verification notice
    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('verification.notice'));

    // Signed verification link verifies email
    $verifyUrl = URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(30),
        ['id' => $user->id, 'hash' => sha1($user->getEmailForVerification())],
    );

    $this->actingAs($user)
        ->get($verifyUrl)
        ->assertRedirect(route('dashboard'))
        ->assertSessionHas('message');

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

test('password recovery prevents enumeration and resets password', function () {
    Notification::fake();

    // Non-existent email still gets generic status response
    $this->post(route('password.email'), [
        'email' => 'nobody@example.com',
    ])->assertSessionHas('status');

    $user = User::factory()->create();

    $this->post(route('password.email'), [
        'email' => $user->email,
    ])->assertSessionHas('status');

    Notification::assertSentTo($user, ResetPassword::class);

    $token = Password::createToken($user);

    $this->post(route('password.store'), [
        'token' => $token,
        'email' => $user->email,
        'password' => 'new-secure-password',
        'password_confirmation' => 'new-secure-password',
    ])->assertRedirect(route('login'));

    expect(Hash::check('new-secure-password', (string) $user->fresh()->password))->toBeTrue();
});

test('google oauth creates verified user and logs them in', function () {
    $socialiteUser = Mockery::mock(SocialiteUser::class);
    $socialiteUser->shouldReceive('getId')->andReturn('google-uid-999');
    $socialiteUser->shouldReceive('getEmail')->andReturn('google.user@example.com');
    $socialiteUser->shouldReceive('getName')->andReturn('Google User');
    $socialiteUser->shouldReceive('getAvatar')->andReturn('https://lh3.googleusercontent.com/avatar.png');

    $provider = Mockery::mock(SocialiteProvider::class);
    $provider->shouldReceive('user')->once()->andReturn($socialiteUser);

    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('dashboard'));

    $user = User::query()->where('email', 'google.user@example.com')->firstOrFail();

    expect($user->google_id)->toBe('google-uid-999')
        ->and($user->google_avatar_url)->toBe('https://lh3.googleusercontent.com/avatar.png')
        ->and($user->password)->toBeNull()
        ->and($user->hasVerifiedEmail())->toBeTrue();

    $this->assertAuthenticatedAs($user);
});
