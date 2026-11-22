<?php

require_once __DIR__ . '/src/Media.php';
require_once __DIR__ . '/src/Game.php';
require_once __DIR__ . '/src/Movie.php';
require_once __DIR__ . '/src/User.php';
require_once __DIR__ . '/src/MediaLibrary.php';

use App\Game;
use App\Movie;
use App\User;
use App\MediaLibrary;

$library = new MediaLibrary();
$user = new User("Mahasiswa");

$library->addMedia(new Game(1, "Mobile Legends", 2016, "Mobile"));
$library->addMedia(new Game(2, "Valorant", 2020, "PC"));
$library->addMedia(new Game(3, "GTA V", 2013, "PC"));
$library->addMedia(new Movie(4, "Avengers Endgame", 2019, 181));
$library->addMedia(new Movie(5, "Interstellar", 2014, 169));

function input(string $message): string
{
    echo $message;
    return trim(fgets(STDIN));
}

function showMenu(): void
{
    echo PHP_EOL;
    echo "==================================" . PHP_EOL;
    echo "          FLIPPLAY SYSTEM         " . PHP_EOL;
    echo "==================================" . PHP_EOL;
    echo "1. Lihat Media Tersedia" . PHP_EOL;
    echo "2. Cari Media berdasarkan Judul" . PHP_EOL;
    echo "3. Lihat Detail Media" . PHP_EOL;
    echo "4. Pinjam Media" . PHP_EOL;
    echo "5. Lihat Koleksi Saya" . PHP_EOL;
    echo "6. Kembalikan Media" . PHP_EOL;
    echo "7. Tambah Game" . PHP_EOL;
    echo "8. Tambah Movie" . PHP_EOL;
    echo "0. Keluar" . PHP_EOL;
    echo "==================================" . PHP_EOL;
}

echo "Selamat Datang di FlipPlay!" . PHP_EOL;

while (true) {
    showMenu();

    $choice = input("Pilih menu: ");

    switch ($choice) {
        case "1":
            $library->listAvailableMedia();
            break;

        case "2":
            $keyword = input("Masukkan judul media: ");
            $results = $library->searchByTitle($keyword);

            echo PHP_EOL . "=== HASIL PENCARIAN ===" . PHP_EOL;

            if (empty($results)) {
                echo "Media tidak ditemukan." . PHP_EOL;
            } else {
                foreach ($results as $media) {
                    echo PHP_EOL;
                    $media->displayInfo();
                }
            }
            break;

        case "3":
            $id = (int) input("Masukkan ID media: ");
            $media = $library->getMediaById($id);

            if ($media !== null) {
                echo PHP_EOL . "=== DETAIL MEDIA ===" . PHP_EOL;
                $media->displayInfo();
            } else {
                echo "Media tidak ditemukan." . PHP_EOL;
            }
            break;

        case "4":
            $id = (int) input("Masukkan ID media yang ingin dipinjam: ");
            $media = $library->getMediaById($id);

            if ($media === null) {
                echo "Media tidak ditemukan." . PHP_EOL;
            } elseif ($user->borrowMedia($media)) {
                echo "Media berhasil dipinjam!" . PHP_EOL;
            } else {
                echo "Media sedang tidak tersedia." . PHP_EOL;
            }
            break;

        case "5":
            $user->showCollection();
            break;

        case "6":
            $id = (int) input("Masukkan ID media yang ingin dikembalikan: ");

            if ($user->returnMedia($id)) {
                echo "Media berhasil dikembalikan!" . PHP_EOL;
            } else {
                echo "Media tidak ditemukan dalam koleksi." . PHP_EOL;
            }
            break;

        case "7":
            echo PHP_EOL . "=== TAMBAH GAME ===" . PHP_EOL;

            $id = (int) input("Masukkan ID Game: ");
            $title = input("Masukkan Judul Game: ");
            $year = (int) input("Masukkan Tahun Rilis: ");
            $platform = input("Masukkan Platform: ");

            if ($id <= 0 || $title === "" || $year <= 0 || $platform === "") {
                echo "Data tidak valid. Silakan coba lagi." . PHP_EOL;
                break;
            }

            $game = new Game($id, $title, $year, $platform);

            if ($library->addMedia($game)) {
                echo "Game berhasil ditambahkan!" . PHP_EOL;
            } else {
                echo "ID media sudah digunakan!" . PHP_EOL;
            }
            break;

        case "8":
            echo PHP_EOL . "=== TAMBAH MOVIE ===" . PHP_EOL;

            $id = (int) input("Masukkan ID Movie: ");
            $title = input("Masukkan Judul Movie: ");
            $year = (int) input("Masukkan Tahun Rilis: ");
            $duration = (int) input("Masukkan Durasi (menit): ");

            if ($id <= 0 || $title === "" || $year <= 0 || $duration <= 0) {
                echo "Data tidak valid. Silakan coba lagi." . PHP_EOL;
                break;
            }

            $movie = new Movie($id, $title, $year, $duration);

            if ($library->addMedia($movie)) {
                echo "Movie berhasil ditambahkan!" . PHP_EOL;
            } else {
                echo "ID media sudah digunakan!" . PHP_EOL;
            }
            break;

        case "0":
            echo "Terima kasih telah menggunakan FlipPlay!" . PHP_EOL;
            exit;

        default:
            echo "Pilihan tidak valid." . PHP_EOL;
            break;
    }
}