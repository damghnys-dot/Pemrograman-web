<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class UserController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $users = User::with('media')->get();

        return UserResource::collection($users);
    }

    public function show(User $user): UserResource
    {
        $user->load('media');

        return new UserResource($user);
    }

    public function addMedia(User $user, Media $media): JsonResponse
    {
        if ($user->media()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada dalam koleksi pengguna.'
            ], 409);
        }

        $user->media()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi pengguna.'
        ], 201);
    }

    public function removeMedia(User $user, Media $media): JsonResponse
    {
        $detached = $user->media()->detach($media->id);

        if ($detached === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi pengguna.'
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi pengguna.'
        ], 200);
    }
}
