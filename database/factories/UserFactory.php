<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'google_id' => null,
            'avatar_path' => null,
            'google_avatar_url' => null,
            'remember_token' => Str::random(10),
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes): array => [
            'email_verified_at' => null,
        ]);
    }

    public function googleOnly(?string $googleId = null, ?string $avatarUrl = null): static
    {
        return $this->state(fn (array $attributes): array => [
            'password' => null,
            'google_id' => $googleId ?? (string) fake()->unique()->numerify('10################'),
            'google_avatar_url' => $avatarUrl ?? 'https://lh3.googleusercontent.com/a/example-avatar',
            'email_verified_at' => now(),
        ]);
    }
}
