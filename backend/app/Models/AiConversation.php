<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiConversation extends Model
{
    protected $fillable = [
        'user_id',
        'language_code',
        'user_message',
        'ai_reply',
        'grammar_feedback',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}