<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuizAttempt extends Model
{
    protected $fillable = [
        'user_id',
        'quiz_id',
        'quiz_key',
        'lang_index',
        'score',
        'total_questions',
        'passed',
        'xp_earned',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'lang_index' => 'integer',
            'score' => 'integer',
            'total_questions' => 'integer',
            'passed' => 'boolean',
            'xp_earned' => 'integer',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }
}
