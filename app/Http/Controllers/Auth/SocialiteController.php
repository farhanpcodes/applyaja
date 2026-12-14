<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirectResponse;
use Throwable;

class SocialiteController extends Controller
{
    public function redirect(): SymfonyRedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (Throwable) {
            $targetRoute = Auth::check() ? 'profile.edit' : 'login';

            return redirect()
                ->route($targetRoute)
                ->with('error', 'Google authentication could not be completed. Please try again.');
        }

        $googleId = (string) $googleUser->getId();
        $googleEmail = mb_strtolower((string) $googleUser->getEmail());
        $googleName = (string) ($googleUser->getName() ?: $googleUser->getNickname() ?: 'ApplyAja User');
        $googleAvatar = $googleUser->getAvatar();

        // Authenticated user linking Google account from Profile -> Connected Accounts
        if (Auth::check()) {
            /** @var User $currentUser */
            $currentUser = $request->user();

            $existingOwner = User::query()
                ->where('google_id', $googleId)
                ->whereKeyNot($currentUser->id)
                ->exists();

            if ($existingOwner) {
                return redirect()
                    ->route('profile.edit')
                    ->with('error', 'This Google account is already linked to another ApplyAja! account.');
            }

            $currentUser->forceFill([
                'google_id' => $googleId,
                'google_avatar_url' => $googleAvatar,
                'email_verified_at' => $currentUser->email_verified_at ?? now(),
            ])->save();

            return redirect()
                ->route('profile.edit')
                ->with('message', 'Google account connected successfully.');
        }

        // Guest sign in / auto-register
        $user = User::query()
            ->where('google_id', $googleId)
            ->orWhere('email', $googleEmail)
            ->first();

        if ($user === null) {
            $user = User::query()->create([
                'name' => $googleName,
                'email' => $googleEmail,
                'password' => null,
                'google_id' => $googleId,
                'google_avatar_url' => $googleAvatar,
                'email_verified_at' => now(),
            ]);
        } else {
            $user->forceFill([
                'google_id' => $googleId,
                'google_avatar_url' => $googleAvatar ?? $user->google_avatar_url,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        }

        Auth::login($user, remember: true);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }
}
