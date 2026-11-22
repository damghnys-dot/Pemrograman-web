<?php

namespace App;

class Movie extends Media
{
    private int $duration;

    public function __construct(
        int $id,
        string $title,
        int $releaseYear,
        int $duration
    ) {
        parent::__construct($id, $title, $releaseYear);
        $this->duration = $duration;
    }

    public function getDuration(): int
    {
        return $this->duration;
    }

    public function displayInfo(): void
    {
        parent::displayInfo();
        echo "Durasi       : " . $this->duration . " menit" . PHP_EOL;
    }
}