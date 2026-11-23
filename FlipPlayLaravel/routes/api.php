<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserController;

// Media CRUD
Route::apiResource('media', MediaController::class);

// User
Route::get('/users', [UserController::class, 'index']);
Route::get('/users/{user}', [UserController::class, 'show']);

// User Media Collection
Route::post('/users/{user}/media/{media}', [UserController::class, 'addMedia']);
Route::delete('/users/{user}/media/{media}', [UserController::class, 'removeMedia']);
