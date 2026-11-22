<?php

namespace App;

class MediaLibrary
{
    private array $mediaItems = [];

    public function addMedia(Media $media): bool
    {
        foreach ($this->mediaItems as $item) {
            if ($item->getId() === $media->getId()) {
                return false;
            }
        }

        $this->mediaItems[] = $media;
        return true;
    }

    public function getMediaById(int $id): ?Media
    {
        foreach ($this->mediaItems as $media) {
            if ($media->getId() === $id) {
                return $media;
            }
        }

        return null;
    }

    public function searchByTitle(string $keyword): array
    {
        $results = [];

        foreach ($this->mediaItems as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                $results[] = $media;
            }
        }

        return $results;
    }

    public function listAvailableMedia(): void
    {
        echo PHP_EOL . "=== DAFTAR MEDIA TERSEDIA ===" . PHP_EOL;

        $found = false;

        foreach ($this->mediaItems as $media) {
            if ($media->isAvailable()) {
                echo PHP_EOL;
                $media->displayInfo();
                $found = true;
            }
        }

        if (!$found) {
            echo "Tidak ada media yang tersedia." . PHP_EOL;
        }
    }
}