<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Media;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $media = [
            [
                'title' => 'God of War Ragnarok',
                'type' => 'game',
                'genre' => 'Action Adventure',
                'release_year' => 2022,
                'description' => 'Game petualangan Kratos dan Atreus.',
            ],
            [
                'title' => 'Spider-Man 2',
                'type' => 'game',
                'genre' => 'Action',
                'release_year' => 2023,
                'description' => 'Game superhero Spider-Man.',
            ],
            [
                'title' => 'Avengers Endgame',
                'type' => 'movie',
                'genre' => 'Action Sci-Fi',
                'release_year' => 2019,
                'description' => 'Film penutup perjalanan Avengers.',
            ],
            [
                'title' => 'Interstellar',
                'type' => 'movie',
                'genre' => 'Sci-Fi',
                'release_year' => 2014,
                'description' => 'Film perjalanan manusia menjelajahi luar angkasa.',
            ],
        ];

        foreach ($media as $item) {
            Media::updateOrCreate(
                ['title' => $item['title']],
                $item
            );
        }
    }
}
