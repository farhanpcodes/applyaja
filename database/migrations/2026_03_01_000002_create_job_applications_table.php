<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('job_applications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('company_name');
            $table->string('position_title');
            $table->string('location', 120)->nullable();
            $table->text('job_url')->nullable();
            $table->string('status', 32)->default('applied');
            $table->date('applied_at');
            $table->timestampTz('interview_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestampsTz();

            $table->index(['user_id', 'status', 'updated_at'], 'job_apps_user_status_updated_idx');
            $table->index(['user_id', 'status', 'applied_at'], 'job_apps_user_status_applied_idx');
            $table->index(['user_id', 'interview_at'], 'job_apps_user_interview_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_applications');
    }
};
