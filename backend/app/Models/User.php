<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'avatar_url',
        'learning_lang',
        'native_lang',
        'courses',
        'proficiency_level',
        'learning_goal',
        'xp',
        'streak',
        'last_active_date',
        'api_token',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'api_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'courses' => 'array',
            'learning_lang' => 'integer',
            'native_lang' => 'integer',
            'xp' => 'integer',
            'streak' => 'integer',
            'last_active_date' => 'date',
        ];
    }

    public function lessonProgress(): HasMany
    {
        return $this->hasMany(LessonProgress::class);
    }

    public function gameScores(): HasMany
    {
        return $this->hasMany(GameScore::class);
    }

    public function dailyActivities(): HasMany
    {
        return $this->hasMany(DailyActivity::class);
    }

    public function tutorChatSessions(): HasMany
    {
        return $this->hasMany(TutorChatSession::class);
    }

    public function quizAttempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function awardActivity(int $xpDelta = 0, int $seconds = 0, ?int $langIndex = null): void
    {
        $today = Carbon::today();
        $last = $this->last_active_date ? Carbon::parse($this->last_active_date)->startOfDay() : null;

        if (! $last) {
            $this->streak = 1;
        } elseif ($last->equalTo($today->copy()->subDay())) {
            $this->streak = max(1, $this->streak + 1);
        } elseif (! $last->equalTo($today)) {
            $this->streak = 1;
        } elseif ($this->streak === 0) {
            $this->streak = 1;
        }

        $this->last_active_date = $today->toDateString();
        if ($xpDelta > 0) {
            $this->xp += $xpDelta;
        }
        $this->save();

        if ($seconds > 0 || $xpDelta > 0) {
            $lang = $langIndex ?? $this->learning_lang ?? 1;
            $activity = DailyActivity::firstOrNew([
                'user_id' => $this->id,
                'lang_index' => $lang,
                'activity_date' => $today->toDateString(),
            ]);
            $activity->seconds = ($activity->seconds ?? 0) + max(0, $seconds);
            $activity->xp_earned = ($activity->xp_earned ?? 0) + max(0, $xpDelta);
            $activity->save();
        }
    }
}
