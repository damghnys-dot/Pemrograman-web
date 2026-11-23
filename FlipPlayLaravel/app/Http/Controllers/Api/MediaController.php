<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MediaController extends Controller
{

public function index(): AnonymousResourceCollection
{
    $query = Media::with('users');

    if (request()->filled('search')) {
        $query->where(
            'title',
            'like',
            '%' . request('search') . '%'
        );
    }

    $media = $query->latest()->get();

    return MediaResource::collection($media);
}

    public function store(StoreMediaRequest $request): MediaResource
    {
        $media = Media::create($request->validated());

        return new MediaResource($media);
    }

    public function show(Media $media): MediaResource
    {
        $media->load('users');

        return new MediaResource($media);
    }

    public function update(
        UpdateMediaRequest $request,
        Media $media
    ): MediaResource {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    public function destroy(Media $media): JsonResponse
    {
        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.'
        ], 200);
    }
}
