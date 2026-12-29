<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public static function buildUserPayload(User $user): array
    {
        $progressRows = $user->lessonProgress()->get();
        $progressByLang = [];
        foreach ($progressRows as $row) {
            $lang = (string) $row->lang_index;
            if (! isset($progressByLang[$lang])) {
                $progressByLang[$lang] = [0, 0, 0, 0, 0, 0];
            }
            if ($row->lesson_index >= 0 && $row->lesson_index < 6) {
                $progressByLang[$lang][$row->lesson_index] = (int) $row->progress;
            }
        }

        $activities = $user->dailyActivities()
            ->where('activity_date', '>=', now()->subDays(14)->toDateString())
            ->get();
        $activityMap = [];
        foreach ($activities as $act) {
            $key = 'time' . $act->lang_index . $act->activity_date;
            $activityMap[$key] = (int) $act->seconds;
        }

        $completedLessons = $progressRows->where('progress', 100)->count();
        $highScore = (int) ($user->gameScores()->max('score') ?? 0);
        $rank = User::where('xp', '>', $user->xp)->count() + 1;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar_url' => $user->avatar_url,
            'learning_lang' => (int) $user->learning_lang,
            'native_lang' => (int) $user->native_lang,
            'courses' => $user->courses ?? [(int) $user->learning_lang],
            'proficiency_level' => $user->proficiency_level ?? 'Beginner',
            'learning_goal' => $user->learning_goal ?? 'Everyday conversations',
            'xp' => (int) $user->xp,
            'streak' => (int) $user->streak,
            'rank' => $rank,
            'completed_lessons' => $completedLessons,
            'letter_catch_high_score' => $highScore,
            'progress_by_lang' => $progressByLang,
            'activity_map' => $activityMap,
        ];
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:190', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'learning_lang' => ['sometimes', 'integer', 'min:0', 'max:9'],
            'native_lang' => ['sometimes', 'integer', 'min:0', 'max:5'],
            'avatar_url' => ['sometimes', 'string', 'max:512'],
        ]);

        $plainToken = Str::random(64);
        $seed = urlencode(preg_replace('/\s+/', '', $validated['name']) ?: 'EasyTalk');
        $defaultAvatar = "https://api.dicebear.com/11.x/notionists/svg?seed={$seed}&backgroundColor=c7d2fe";
        $learningLang = $validated['learning_lang'] ?? 1;

        $user = User::create([
            'name' => $validated['name'],
            'email' => strtolower($validated['email']),
            'password' => $validated['password'],
            'avatar_url' => $validated['avatar_url'] ?? $defaultAvatar,
            'learning_lang' => $learningLang,
            'native_lang' => $validated['native_lang'] ?? 1,
            'courses' => [$learningLang],
            'proficiency_level' => 'Beginner',
            'learning_goal' => 'Everyday conversations',
            'xp' => 0,
            'streak' => 1,
            'last_active_date' => now()->toDateString(),
            'api_token' => hash('sha256', $plainToken),
        ]);

        return response()->json([
            'token' => $plainToken,
            'user' => self::buildUserPayload($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower($validated['email']))->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        $plainToken = Str::random(64);
        $user->api_token = hash('sha256', $plainToken);
        $user->save();

        return response()->json([
            'token' => $plainToken,
            'user' => self::buildUserPayload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'user' => self::buildUserPayload($user),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'avatar_url' => ['sometimes', 'string', 'max:512'],
            'learning_lang' => ['sometimes', 'integer', 'min:0', 'max:9'],
            'native_lang' => ['sometimes', 'integer', 'min:0', 'max:5'],
            'courses' => ['sometimes', 'array', 'min:1'],
            'courses.*' => ['integer', 'min:0', 'max:9'],
            'proficiency_level' => ['sometimes', 'string', 'max:32'],
            'learning_goal' => ['sometimes', 'string', 'max:64'],
        ]);

        if (isset($validated['learning_lang'])) {
            $courses = $validated['courses'] ?? ($user->courses ?? []);
            if (! in_array($validated['learning_lang'], $courses, true)) {
                $courses[] = $validated['learning_lang'];
            }
            $validated['courses'] = array_values(array_unique(array_map('intval', $courses)));
        } elseif (isset($validated['courses'])) {
            $validated['courses'] = array_values(array_unique(array_map('intval', $validated['courses'])));
        }

        $user->fill($validated);
        $user->save();

        return response()->json([
            'user' => self::buildUserPayload($user),
        ]);
    }

    public function onboarding(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'learning_lang' => ['sometimes', 'integer', 'min:0', 'max:9'],
            'native_lang' => ['sometimes', 'integer', 'min:0', 'max:5'],
            'level' => ['sometimes', 'string', 'max:32'],
            'goal' => ['sometimes', 'string', 'max:64'],
        ]);

        if (isset($validated['learning_lang'])) {
            $user->learning_lang = (int) $validated['learning_lang'];
            $courses = $user->courses ?? [];
            if (! in_array($user->learning_lang, $courses, true)) {
                $courses[] = $user->learning_lang;
            }
            $user->courses = array_values(array_unique(array_map('intval', $courses)));
        }
        if (isset($validated['native_lang'])) {
            $user->native_lang = (int) $validated['native_lang'];
        }
        if (isset($validated['level'])) {
            $user->proficiency_level = $validated['level'];
        }
        if (isset($validated['goal'])) {
            $user->learning_goal = $validated['goal'];
        }
        $user->save();

        return response()->json([
            'user' => self::buildUserPayload($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        if ($user) {
            $user->api_token = null;
            $user->save();
        }

        return response()->json(['ok' => true]);
    }
}
