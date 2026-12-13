<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    // Menampilkan profil pengguna yang sedang login
    public function profile(Request $request): UserResource
    {
        $user = $request->user()->load('role');

        return new UserResource($user);
    }

    // Menampilkan daftar pengguna
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::with('role')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($request->role, function ($query, $role) {
                $query->whereHas('role', function ($q) use ($role) {
                    $q->where('name', $role);
                });
            })
            ->latest()
            ->paginate(10);

        return UserResource::collection($users);
    }

    // Menambahkan pengguna
    public function store(StoreUserRequest $request): UserResource
    {
        $validated = $request->validated();

        $role = Role::where('name', $validated['role'])->firstOrFail();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role_id' => $role->id,
        ]);

        return (new UserResource($user->load('role')))
            ->additional(['message' => 'Pengguna berhasil ditambahkan.']);
    }

    // Mengubah data pengguna
    public function update(UpdateUserRequest $request, User $user): UserResource
    {
        $validated = $request->validated();

        $role = Role::where('name', $validated['role'])->firstOrFail();

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->role_id = $role->id;

        if (! empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return new UserResource($user->load('role'));
    }

    // Menghapus pengguna
    public function destroy(User $user): JsonResponse
    {
        $user->delete();

        return response()->json([
            'message' => 'Pengguna berhasil dihapus.',
        ]);
    }
}
