<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'flipplay');
Route::view('/{path}', 'flipplay')->where('path', '^(?!api).*$');
