<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GameScore;
use App\Models\LessonProgress;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    public function saveLesson(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'lang_index' => ['required', 'integer', 'min:0', 'max:9'],
            'lesson_index' => ['required', 'integer', 'min:0', 'max:15'],
            'progress' => ['required', 'integer', 'min:0', 'max:100'],
            'seconds' => ['sometimes', 'integer', 'min:0', 'max:7200'],
        ]);

        $existing = LessonProgress::where('user_id', $user->id)
            ->where('lang_index', $validated['lang_index'])
            ->where('lesson_index', $validated['lesson_index'])
            ->first();

        $wasCompleted = $existing && $existing->progress >= 100;
        $newProgress = max($existing ? (int) $existing->progress : 0, (int) $validated['progress']);

        $record = LessonProgress::updateOrCreate(
            [
                'user_id' => $user->id,
                'lang_index' => $validated['lang_index'],
                'lesson_index' => $validated['lesson_index'],
            ],
            [
                'progress' => $newProgress,
                'completed_at' => $newProgress >= 100 ? ($existing?->completed_at ?? now()) : null,
            ]
        );

        $xpAwarded = (! $wasCompleted && $newProgress >= 100) ? 120 : 15;
        $user->awardActivity($xpAwarded, (int) ($validated['seconds'] ?? 120), (int) $validated['lang_index']);

        return response()->json([
            'lesson_progress' => $record,
            'xp_awarded' => $xpAwarded,
            'user' => AuthController::buildUserPayload($user->fresh()),
        ]);
    }

    public function recordActivity(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'lang_index' => ['required', 'integer', 'min:0', 'max:9'],
            'seconds' => ['required', 'integer', 'min:1', 'max:7200'],
        ]);

        $xpAwarded = max(5, (int) round($validated['seconds'] / 20));
        $user->awardActivity($xpAwarded, (int) $validated['seconds'], (int) $validated['lang_index']);

        return response()->json([
            'xp_awarded' => $xpAwarded,
            'user' => AuthController::buildUserPayload($user->fresh()),
        ]);
    }

    public function saveGameScore(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'game_key' => ['sometimes', 'string', 'max:48'],
            'lang_index' => ['required', 'integer', 'min:0', 'max:9'],
            'score' => ['required', 'integer', 'min:0', 'max:100000'],
            'words_solved' => ['sometimes', 'integer', 'min:0', 'max:1000'],
        ]);

        $score = (int) $validated['score'];
        $words = (int) ($validated['words_solved'] ?? 0);
        $xpEarned = $score > 0 ? max(10, min(180, (int) round($score / 3) + $words * 5)) : 0;

        $gameScore = GameScore::create([
            'user_id' => $user->id,
            'game_key' => $validated['game_key'] ?? 'letter_catch',
            'lang_index' => $validated['lang_index'],
            'score' => $score,
            'words_solved' => $words,
            'xp_earned' => $xpEarned,
        ]);

        if ($xpEarned > 0) {
            $user->awardActivity($xpEarned, max(30, $words * 15), (int) $validated['lang_index']);
        }

        return response()->json([
            'game_score' => $gameScore,
            'xp_awarded' => $xpEarned,
            'user' => AuthController::buildUserPayload($user->fresh()),
        ], 201);
    }

    public function saveQuizAttempt(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'quiz_key' => ['sometimes', 'string', 'max:64'],
            'lang_index' => ['required', 'integer', 'min:0', 'max:9'],
            'score' => ['required', 'integer', 'min:0', 'max:1000'],
            'total_questions' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $pct = ($validated['score'] / max(1, $validated['total_questions'])) * 100;
        $passed = $pct >= 60;
        $xpEarned = $passed ? 80 : 25;

        $attempt = QuizAttempt::create([
            'user_id' => $user->id,
            'quiz_key' => $validated['quiz_key'] ?? 'general',
            'lang_index' => $validated['lang_index'],
            'score' => $validated['score'],
            'total_questions' => $validated['total_questions'],
            'passed' => $passed,
            'xp_earned' => $xpEarned,
            'completed_at' => now(),
        ]);

        $user->awardActivity($xpEarned, 90, (int) $validated['lang_index']);

        return response()->json([
            'quiz_attempt' => $attempt,
            'xp_awarded' => $xpEarned,
            'user' => AuthController::buildUserPayload($user->fresh()),
        ], 201);
    }
}
