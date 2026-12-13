<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('name', 'Admin')->firstOrFail();

        User::firstOrCreate(
            ['email' => 'admin@sipandgo.com'],
            [
                'name' => 'Administrator',
                'password' => 'admin12345',
                'role_id' => $adminRole->id,
            ]
        );
    }
}
