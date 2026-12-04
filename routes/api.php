<?php

use App\Http\Controllers\Api\SkriningController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'KidNova Kidney Expert System Backend (Laravel Stateless API)',
        'time' => now()->toIso8601String(),
    ]);
});

// Skrining Ginjal Fuzzy Mamdani & Kurasi Tips Klinis (Stateless / Tanpa Login)
Route::post('/skrining', [SkriningController::class, 'calculate']);
Route::get('/edukasi', [SkriningController::class, 'getEdukasi']);
