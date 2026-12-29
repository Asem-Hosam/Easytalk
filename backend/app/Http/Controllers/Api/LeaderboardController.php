<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var User|null $me */
        $me = $request->user();

        $topUsers = User::query()
            ->orderByDesc('xp')
            ->orderBy('id')
            ->limit(25)
            ->get(['id', 'name', 'avatar_url', 'xp', 'streak', 'learning_lang']);

        $standings = [];
        foreach ($topUsers as $idx => $u) {
            $standings[] = [
                'rank' => $idx + 1,
                'id' => $u->id,
                'name' => $u->name,
                'avatar' => $u->avatar_url,
                'xp' => (int) $u->xp,
                'streak' => (int) $u->streak,
                'learning_lang' => (int) $u->learning_lang,
                'isSelf' => $me ? ($me->id === $u->id) : false,
            ];
        }

        $myRank = null;
        $myCompleted = 0;
        if ($me) {
            $myRank = User::where('xp', '>', $me->xp)->count() + 1;
            $myCompleted = $me->lessonProgress()->where('progress', 100)->count();

            $inTop = collect($standings)->contains(fn ($s) => $s['id'] === $me->id);
            if (! $inTop) {
                $standings[] = [
                    'rank' => $myRank,
                    'id' => $me->id,
                    'name' => $me->name,
                    'avatar' => $me->avatar_url,
                    'xp' => (int) $me->xp,
                    'streak' => (int) $me->streak,
                    'learning_lang' => (int) $me->learning_lang,
                    'isSelf' => true,
                ];
            }
        }

        return response()->json([
            'required_lessons' => 3,
            'completed_lessons' => $myCompleted,
            'unlocked' => $me ? ($myCompleted >= 3 || $me->xp >= 240) : false,
            'user_rank' => $myRank,
            'user_xp' => $me ? (int) $me->xp : 0,
            'total_learners' => User::count(),
            'standings' => $standings,
        ]);
    }
}
