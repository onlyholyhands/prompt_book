<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\LikeController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PromptController;
use Illuminate\Support\Facades\Route;

// Public authentication routes
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
});

// Public read routes (optionally authenticated via auth('sanctum') inside controllers)
Route::get('/prompts', [PromptController::class, 'index']);
Route::get('/prompts/{prompt}', [PromptController::class, 'show']);
Route::get('/profiles/{username}', [ProfileController::class, 'show']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Profile management
    Route::patch('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);
    Route::delete('/profile/avatar', [ProfileController::class, 'deleteAvatar']);

    // Personal & public prompt management
    Route::get('/my/prompts', [PromptController::class, 'mine']);
    Route::post('/prompts', [PromptController::class, 'store']);
    Route::post('/prompts/{prompt}/duplicate', [PromptController::class, 'duplicate']);
    Route::patch('/prompts/{prompt}', [PromptController::class, 'update']);
    Route::patch('/prompts/{prompt}/visibility', [PromptController::class, 'toggleVisibility']);
    Route::delete('/prompts/{prompt}', [PromptController::class, 'destroy']);

    // Social interactions
    Route::post('/prompts/{prompt}/like', [LikeController::class, 'toggle']);
    Route::post('/prompts/{prompt}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
});
