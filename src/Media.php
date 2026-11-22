<?php

namespace App;

class Media
{
    protected int $id;
    protected string $title;
    protected int $releaseYear;
    protected bool $available = true;

    public function __construct(int $id, string $title, int $releaseYear)
    {
        $this->id = $id;
        $this->title = $title;
        $this->releaseYear = $releaseYear;
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getReleaseYear(): int
    {
        return $this->releaseYear;
    }

    public function isAvailable(): bool
    {
        return $this->available;
    }

    public function borrow(): bool
    {
        if (!$this->available) {
            return false;
        }

        $this->available = false;
        return true;
    }

    public function returnToLibrary(): void
    {
        $this->available = true;
    }

    public function displayInfo(): void
    {
        echo "ID           : " . $this->id . PHP_EOL;
        echo "Judul        : " . $this->title . PHP_EOL;
        echo "Tahun Rilis  : " . $this->releaseYear . PHP_EOL;
        echo "Status       : " . ($this->available ? "Tersedia" : "Dipinjam") . PHP_EOL;
    }
}