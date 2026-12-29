<?php

namespace Database\Seeders;

use App\Models\AiConversation;
use App\Models\DailyActivity;
use App\Models\GameScore;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\TutorChatSession;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Curriculum Lessons & Quizzes
        $topics = [
            ['Ordering coffee', 'A1', 'Order drinks, sizes, and café items politely.'],
            ['At the airport', 'A1', 'Check in, present your passport, and navigate gates.'],
            ['Job interview', 'B1', 'Introduce your experience and career strengths.'],
            ['Café requests', 'A2', 'Ask for Wi-Fi, receipts, and table service.'],
            ['Travel plans', 'A2', 'Book hotels, trains, and ask for local directions.'],
            ['At work', 'B1', 'Collaborate in meetings and schedule deadlines.'],
        ];

        foreach ($topics as $idx => [$title, $lvl, $summary]) {
            $lesson = Lesson::updateOrCreate(
                ['title' => $title, 'language_code' => 'en'],
                [
                    'level' => $lvl,
                    'summary' => $summary,
                    'content' => "Interactive dialogue and vocabulary unit for {$title}.",
                    'order_index' => $idx + 1,
                ]
            );

            if ($idx < 3) {
                $quiz = Quiz::updateOrCreate(
                    ['title' => "{$title} Assessment", 'language_code' => 'en'],
                    ['lesson_id' => $lesson->id, 'passing_score' => 60]
                );

                if ($quiz->questions()->count() === 0) {
                    QuizQuestion::create([
                        'quiz_id' => $quiz->id,
                        'question_text' => "Which phrase best fits '{$title}'?",
                        'options' => [
                            "I'd like a small latte, please.",
                            "Where is the nearest library?",
                            "Turn off the television.",
                        ],
                        'correct_answer' => "I'd like a small latte, please.",
                        'explanation' => 'Polite natural request used in everyday conversations.',
                    ]);
                }
            }
        }

        // 2. Seed Leaderboard Learners & Demo Accounts (password for all demo accounts: password123)
        $learners = [
            [
                'name' => 'Aya Chekhab',
                'email' => 'aya@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/9.x/micah/svg?seed=AyaChekhab&hair=full&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&shirt=collared&shirtColor=5c3a21&mouth=smile&facialHairProbability=0&glassesProbability=0&backgroundColor=c7d2fe',
                'learning_lang' => 7, // French
                'native_lang' => 1,   // Arabic
                'courses' => [7, 1],
                'proficiency_level' => 'Intermediate',
                'learning_goal' => 'Career',
                'xp' => 640,
                'streak' => 7,
                'completed_count' => 4,
            ],
            [
                'name' => 'Asem Hosam',
                'email' => 'asem@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/11.x/notionists/svg?backgroundColor=ffb703&hairVariant=hat&hairProbability=100&seed=Ase',
                'learning_lang' => 9, // Turkish
                'native_lang' => 1,   // Arabic
                'courses' => [9, 1, 7],
                'proficiency_level' => 'Intermediate',
                'learning_goal' => 'Everyday conversations',
                'xp' => 580,
                'streak' => 5,
                'completed_count' => 4,
            ],
            [
                'name' => 'Ahmed Jamal',
                'email' => 'ahmed@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/9.x/micah/svg?seed=AhmedJamal&hair=fonze&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&facialHairProbability=0&earringsProbability=0&shirt=collared&shirtColor=1f2937&mouth=smile&glassesProbability=0&backgroundColor=bae6fd',
                'learning_lang' => 8, // German
                'native_lang' => 1,   // Arabic
                'courses' => [8, 1],
                'proficiency_level' => 'Intermediate',
                'learning_goal' => 'Travel',
                'xp' => 510,
                'streak' => 4,
                'completed_count' => 3,
            ],
            [
                'name' => 'Lina Haddad',
                'email' => 'lina@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/11.x/notionists/svg?seed=Lina&backgroundColor=fbcfe8',
                'learning_lang' => 6, // Spanish
                'native_lang' => 1,
                'courses' => [6],
                'proficiency_level' => 'Beginner',
                'learning_goal' => 'Travel',
                'xp' => 390,
                'streak' => 3,
                'completed_count' => 3,
            ],
            [
                'name' => 'Omar Tazi',
                'email' => 'omar@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/11.x/notionists/svg?seed=Omar&backgroundColor=bbf7d0',
                'learning_lang' => 1, // English US
                'native_lang' => 1,
                'courses' => [1],
                'proficiency_level' => 'Beginner',
                'learning_goal' => 'Study abroad',
                'xp' => 290,
                'streak' => 2,
                'completed_count' => 2,
            ],
            [
                'name' => 'Nadia Kettani',
                'email' => 'nadia@easytalk.ai',
                'avatar_url' => 'https://api.dicebear.com/11.x/notionists/svg?seed=Nadia&backgroundColor=ddd6fe',
                'learning_lang' => 0, // English UK
                'native_lang' => 1,
                'courses' => [0],
                'proficiency_level' => 'Beginner',
                'learning_goal' => 'Everyday conversations',
                'xp' => 210,
                'streak' => 1,
                'completed_count' => 1,
            ],
        ];

        foreach ($learners as $data) {
            $completedCount = $data['completed_count'];
            unset($data['completed_count']);

            $user = User::updateOrCreate(
                ['email' => $data['email']],
                array_merge($data, [
                    'password' => 'password123',
                    'last_active_date' => now()->toDateString(),
                ])
            );

            for ($i = 0; $i < 6; $i++) {
                $pct = $i < $completedCount ? 100 : ($i === $completedCount ? 50 : 0);
                if ($pct > 0) {
                    LessonProgress::updateOrCreate(
                        [
                            'user_id' => $user->id,
                            'lang_index' => $user->learning_lang,
                            'lesson_index' => $i,
                        ],
                        [
                            'progress' => $pct,
                            'completed_at' => $pct === 100 ? now()->subDays($completedCount - $i) : null,
                        ]
                    );
                }
            }

            GameScore::firstOrCreate(
                ['user_id' => $user->id, 'game_key' => 'letter_catch', 'lang_index' => $user->learning_lang],
                ['score' => 120 + ($user->xp / 4), 'words_solved' => 6, 'xp_earned' => 60]
            );

            for ($d = 0; $d < min(4, $user->streak); $d++) {
                DailyActivity::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'lang_index' => $user->learning_lang,
                        'activity_date' => now()->subDays($d)->toDateString(),
                    ],
                    [
                        'seconds' => 420 + ($d * 90),
                        'xp_earned' => 80,
                    ]
                );
            }
        }

        // 3. Seed a sample AI Tutor chat session for Asem so DB inspection shows chat records
        $asem = User::where('email', 'asem@easytalk.ai')->first();
        if ($asem && $asem->tutorChatSessions()->count() === 0) {
            $chat = TutorChatSession::create([
                'user_id' => $asem->id,
                'client_uid' => 'chat-seeded-demo',
                'title' => 'Ordering Coffee in Turkish',
                'scenario_id' => 0,
                'lang_index' => 9,
            ]);
            $chat->messages()->createMany([
                [
                    'client_msg_id' => 'u-seed-1',
                    'is_user' => true,
                    'text' => 'Merhaba, bir kahve lütfen.',
                ],
                [
                    'client_msg_id' => 'a-seed-2',
                    'is_user' => false,
                    'text' => 'Merhaba! Tabii, kahvenizi hangi boy istersiniz?',
                    'translation' => 'مرحباً! بالطبع، أي حجم تفضل لقهوتك؟',
                ],
            ]);

            AiConversation::create([
                'user_id' => $asem->id,
                'language_code' => 'tr-TR',
                'user_message' => 'Merhaba, bir kahve lütfen.',
                'ai_reply' => 'Merhaba! Tabii, kahvenizi hangi boy istersiniz?',
                'grammar_feedback' => 'مرحباً! بالطبع، أي حجم تفضل لقهوتك؟',
            ]);
        }
    }
}
