<?php

use App\Models\User;

test('root redirects guests to login and authenticated users to dashboard', function () {
    $this->get(route('home'))->assertRedirect(route('login'));

    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('home'))
        ->assertRedirect(route('dashboard'));
});
