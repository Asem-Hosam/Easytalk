<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiConversation;
use App\Models\TutorChatMessage;
use App\Models\TutorChatSession;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TutorChatController extends Controller
{
    private static function formatSession(TutorChatSession $session): array
    {
        return [
            'id' => $session->client_uid,
            'title' => $session->title,
            'scenarioId' => (int) $session->scenario_id,
            'lang' => (int) $session->lang_index,
            'updatedAt' => $session->updated_at ? $session->updated_at->getTimestampMs() : (now()->getTimestamp() * 1000),
            'messages' => $session->messages->map(fn (TutorChatMessage $m) => [
                'id' => $m->client_msg_id ?: ('m-' . $m->id),
                'user' => (bool) $m->is_user,
                'text' => $m->text,
                'translation' => $m->translation,
                'feedback' => $m->feedback,
                'correction' => $m->correction,
            ])->values()->all(),
        ];
    }

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $sessions = $user->tutorChatSessions()
            ->with('messages')
            ->orderByDesc('updated_at')
            ->limit(40)
            ->get();

        return response()->json([
            'chats' => $sessions->map(fn (TutorChatSession $s) => self::formatSession($s))->values()->all(),
        ]);
    }

    public function upsert(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['required', 'string', 'max:64'],
            'title' => ['required', 'string', 'max:160'],
            'scenarioId' => ['required', 'integer', 'min:0', 'max:20'],
            'lang' => ['required', 'integer', 'min:0', 'max:9'],
            'messages' => ['present', 'array', 'max:200'],
            'messages.*.id' => ['required', 'string', 'max:64'],
            'messages.*.user' => ['sometimes', 'boolean'],
            'messages.*.text' => ['required', 'string'],
            'messages.*.translation' => ['nullable', 'string'],
            'messages.*.feedback' => ['nullable', 'string'],
            'messages.*.correction' => ['nullable', 'string'],
        ]);

        $session = TutorChatSession::updateOrCreate(
            [
                'user_id' => $user->id,
                'client_uid' => $validated['id'],
            ],
            [
                'title' => $validated['title'],
                'scenario_id' => $validated['scenarioId'],
                'lang_index' => $validated['lang'],
            ]
        );

        $existingCount = $session->messages()->count();
        $incoming = $validated['messages'];

        $session->messages()->delete();
        foreach ($incoming as $m) {
            $session->messages()->create([
                'client_msg_id' => $m['id'],
                'is_user' => ! empty($m['user']),
                'text' => $m['text'],
                'translation' => $m['translation'] ?? null,
                'feedback' => $m['feedback'] ?? null,
                'correction' => $m['correction'] ?? null,
            ]);
        }
        $session->touch();

        // Also log new turns into ai_conversations table for graduation report inspection
        if (count($incoming) > $existingCount && count($incoming) >= 2) {
            $last = $incoming[count($incoming) - 1];
            $prev = $incoming[count($incoming) - 2];
            if (empty($last['user']) && ! empty($prev['user'])) {
                $locales = ['en-GB', 'en-US', 'en-AU', 'en-CA', 'en-IE', 'en-NZ', 'es-ES', 'fr-FR', 'de-DE', 'tr-TR'];
                AiConversation::create([
                    'user_id' => $user->id,
                    'language_code' => $locales[$validated['lang']] ?? 'en-US',
                    'user_message' => $prev['text'],
                    'ai_reply' => $last['text'],
                    'grammar_feedback' => $last['translation'] ?? null,
                ]);
                $user->awardActivity(15, 30, (int) $validated['lang']);
            }
        }

        $session->load('messages');

        return response()->json([
            'chat' => self::formatSession($session),
            'user' => AuthController::buildUserPayload($user->fresh()),
        ]);
    }

    public function destroy(Request $request, string $clientUid): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        TutorChatSession::where('user_id', $user->id)
            ->where('client_uid', $clientUid)
            ->delete();

        return response()->json(['ok' => true]);
    }
}
