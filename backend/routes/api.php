<?php

use App\Http\Controllers\Api\AiConversationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LeaderboardController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\LocalAiGatewayController;
use App\Http\Controllers\Api\ProgressController;
use App\Http\Controllers\Api\QuizAttemptController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\TutorChatController;
use Illuminate\Support\Facades\Route;

// Public health & status
Route::get('/health', fn () => response()->json([
    'ok' => true,
    'service' => 'EasyTalk Laravel 12 API',
    'database' => config('database.default'),
]));

// Authentication
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Public/Optional-Auth Leaderboard
Route::middleware('api.optional')->get('/leaderboard', [LeaderboardController::class, 'index']);

// Authenticated Learner Endpoints
Route::middleware('api.auth')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/onboarding/language', [AuthController::class, 'onboarding']);

    // Progress: Lessons, Daily Activity, Games, Quizzes
    Route::post('/progress/lesson', [ProgressController::class, 'saveLesson']);
    Route::post('/progress/activity', [ProgressController::class, 'recordActivity']);
    Route::post('/progress/game', [ProgressController::class, 'saveGameScore']);
    Route::post('/progress/quiz', [ProgressController::class, 'saveQuizAttempt']);

    // AI Tutor Persistent Chat Sessions
    Route::get('/tutor/chats', [TutorChatController::class, 'index']);
    Route::post('/tutor/chats', [TutorChatController::class, 'upsert']);
    Route::delete('/tutor/chats/{clientUid}', [TutorChatController::class, 'destroy']);
});

// Local AI & Voice Gateway (enables Vercel -> single Cloudflare Tunnel -> Ollama + Voice + DB)
Route::post('/ollama/api/chat', [LocalAiGatewayController::class, 'ollamaChat']);
Route::get('/ollama/api/tags', [LocalAiGatewayController::class, 'ollamaTags']);
Route::get('/voice/health', [LocalAiGatewayController::class, 'voiceHealth']);
Route::post('/voice/tts', [LocalAiGatewayController::class, 'voiceTts']);
Route::post('/voice/stt', [LocalAiGatewayController::class, 'voiceStt']);

// Original Curriculum Resource Endpoints
Route::apiResource('lessons', LessonController::class);
Route::apiResource('quizzes', QuizController::class);
Route::apiResource('quiz-attempts', QuizAttemptController::class)->only(['index', 'store', 'show']);
Route::apiResource('ai-conversations', AiConversationController::class)->only(['index', 'store', 'show']);
