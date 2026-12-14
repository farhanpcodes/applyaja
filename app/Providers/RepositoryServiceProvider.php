<?php

namespace App\Providers;

use App\Repositories\Contracts\ApplicationHistoryRepositoryInterface;
use App\Repositories\Contracts\JobApplicationRepositoryInterface;
use App\Repositories\Eloquent\EloquentApplicationHistoryRepository;
use App\Repositories\Eloquent\EloquentJobApplicationRepository;
use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register repository interface bindings.
     */
    public function register(): void
    {
        $this->app->bind(
            JobApplicationRepositoryInterface::class,
            EloquentJobApplicationRepository::class,
        );

        $this->app->bind(
            ApplicationHistoryRepositoryInterface::class,
            EloquentApplicationHistoryRepository::class,
        );
    }
}
