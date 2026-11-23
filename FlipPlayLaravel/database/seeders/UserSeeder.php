<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@flipplay.com'],
            [
                'name' => 'Admin FlipPlay',
                'password' => 'password123',
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@flipplay.com'],
            [
                'name' => 'User FlipPlay',
                'password' => 'password123',
            ]
        );
    }
}
