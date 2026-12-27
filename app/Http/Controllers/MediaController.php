<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    // Menampilkan seluruh media dan pencarian berdasarkan judul
    public function index(Request $request)
    {
        $query = Media::query();

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        return MediaResource::collection($query->get());
    }

    // Menampilkan detail media beserta pengguna koleksinya
    public function show(Media $media)
    {
        $media->load('users');

        return new MediaResource($media);
    }

    // Menambahkan media beserta thumbnail
    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $path = $request->file('thumbnail')
                ->store('thumbnails', 'public');

            $data['thumbnail'] = asset('storage/' . $path);
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    // Memperbarui media beserta thumbnail
    public function update(UpdateMediaRequest $request, Media $media)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnail($media->thumbnail);

            $path = $request->file('thumbnail')
                ->store('thumbnails', 'public');

            $data['thumbnail'] = asset('storage/' . $path);
        }

        $media->update($data);

        return new MediaResource($media);
    }

    // Menghapus media
    public function destroy(Media $media)
    {
        $this->deleteThumbnail($media->thumbnail);

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus.'
        ]);
    }

    // Menghapus file thumbnail dari storage
    private function deleteThumbnail(?string $thumbnail): void
    {
        if (!$thumbnail) {
            return;
        }

        $path = parse_url($thumbnail, PHP_URL_PATH);

        if (!$path || !str_starts_with($path, '/storage/thumbnails/')) {
            return;
        }

        $relativePath = substr($path, strlen('/storage/'));

        Storage::disk('public')->delete($relativePath);
    }
}
