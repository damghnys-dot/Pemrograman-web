<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>FlipPlay — Temukan cerita favoritmu</title>
    <meta name="description" content="Jelajahi koleksi film dan anime pilihan di FlipPlay.">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <div id="app">
        <main class="boot-loading"><span class="spinner"></span> Menyiapkan FlipPlay...</main>
    </div>
</body>
</html>
