<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\Role;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $validatedData = $request->validated();

        $customerRole = Role::where('name', 'Customer')->first();

        if (! $customerRole) {
            return response()->json([
                'message' => 'Role Customer belum tersedia.',
            ], 500);
        }

        $user = User::create([
            'name' => $validatedData['name'],
            'email' => $validatedData['email'],
            'phone' => $validatedData['phone'],
            'password' => Hash::make($validatedData['password']),
            'role_id' => $customerRole->id,
        ]);

        $token = $user->createToken('customer-token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'user' => $this->userData($user, $customerRole->name),
            'token' => $token,
        ], 201);
    }

    public function login(
        LoginRequest $request,
        ActivityLogService $activityLog
    ): JsonResponse {
        $validatedData = $request->validated();

        $user = User::with('role')
            ->where('email', $validatedData['email'])
            ->first();

        if (
            ! $user ||
            ! Hash::check($validatedData['password'], $user->password)
        ) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password tidak sesuai.'],
            ]);
        }

        if (
            ! $user->role ||
            ! in_array($user->role->name, ['Admin', 'Customer'])
        ) {
            return response()->json([
                'message' => 'Role akun tidak valid.',
            ], 403);
        }

        $tokenName = $user->role->name === 'Admin'
            ? 'admin-token'
            : 'customer-token';

        $token = $user->createToken($tokenName)->plainTextToken;
        $activityLog->record(
            'login',
            $user,
            "{$user->name} berhasil login",
            [],
            [],
            $user
        );

        return response()->json([
            'message' => 'Login berhasil.',
            'user' => $this->userData($user, $user->role->name),
            'token' => $token,
        ], 200);
    }

    public function logout(
        Request $request,
        ActivityLogService $activityLog
    ): JsonResponse {
        $user = $request->user();

        $user->currentAccessToken()->delete();

        $activityLog->record(
            'logout',
            $user,
            "{$user->name} keluar dari sistem",
            [],
            [],
            $user
        );

        return response()->json([
            'message' => 'Logout berhasil.',
        ], 200);
    }

    private function userData(User $user, string $roleName): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $roleName,
        ];
    }
}
