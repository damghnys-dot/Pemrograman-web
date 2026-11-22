<?php

namespace App;

class User
{
    private string $name;
    private array $collection = [];

    public function __construct(string $name)
    {
        $this->name = $name;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function borrowMedia(Media $media): bool
    {
        if (!$media->borrow()) {
            return false;
        }

        $this->collection[] = $media;
        return true;
    }

    public function returnMedia(int $mediaId): bool
    {
        foreach ($this->collection as $index => $media) {
            if ($media->getId() === $mediaId) {
                $media->returnToLibrary();
                unset($this->collection[$index]);
                $this->collection = array_values($this->collection);

                return true;
            }
        }

        return false;
    }

    public function showCollection(): void
    {
        echo PHP_EOL . "=== KOLEKSI " . strtoupper($this->name) . " ===" . PHP_EOL;

        if (empty($this->collection)) {
            echo "Belum ada media yang dipinjam." . PHP_EOL;
            return;
        }

        foreach ($this->collection as $media) {
            echo PHP_EOL;
            $media->displayInfo();
        }
    }
}