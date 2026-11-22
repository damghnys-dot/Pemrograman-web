<?php

namespace App;

class Game extends Media
{
    private string $platform;

    public function __construct(
        int $id,
        string $title,
        int $releaseYear,
        string $platform
    ) {
        parent::__construct($id, $title, $releaseYear);
        $this->platform = $platform;
    }

    public function getPlatform(): string
    {
        return $this->platform;
    }

    public function displayInfo(): void
    {
        parent::displayInfo();
        echo "Platform     : " . $this->platform . PHP_EOL;
    }
}