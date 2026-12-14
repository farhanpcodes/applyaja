<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\JobApplicationService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    public function __construct(
        private readonly JobApplicationService $applicationService,
    ) {}

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        /** @var User|null $user */
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name', 'ApplyAja!'),
            'auth' => [
                'user' => $user !== null ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                    'avatar_url' => $user->resolvedAvatarUrl(),
                    'initials' => $user->initials(),
                    'has_custom_avatar' => is_string($user->avatar_path) && $user->avatar_path !== '',
                    'has_google_avatar' => is_string($user->google_avatar_url) && $user->google_avatar_url !== '',
                    'has_password' => $user->hasPassword(),
                    'has_google_connected' => $user->hasGoogleConnected(),
                    'created_at' => $user->created_at?->toIso8601String(),
                ] : null,
            ],
            'workspace' => [
                'applicationsCount' => $user !== null
                    ? $this->applicationService->getTotalCountForUser($user)
                    : 0,
            ],
            'flash' => [
                'message' => fn (): mixed => $request->session()->get('message'),
                'error' => fn (): mixed => $request->session()->get('error'),
                'status' => fn (): mixed => $request->session()->get('status'),
            ],
            'unreadNotificationsCount' => 0,
        ];
    }
}
