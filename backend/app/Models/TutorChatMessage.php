<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TutorChatMessage extends Model
{
    protected $fillable = [
        'session_id',
        'client_msg_id',
        'is_user',
        'text',
        'translation',
        'feedback',
        'correction',
    ];

    protected function casts(): array
    {
        return [
            'is_user' => 'boolean',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(TutorChatSession::class, 'session_id');
    }
}
