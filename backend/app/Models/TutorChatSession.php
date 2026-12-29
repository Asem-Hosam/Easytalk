<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TutorChatSession extends Model
{
    protected $fillable = [
        'user_id',
        'client_uid',
        'title',
        'scenario_id',
        'lang_index',
    ];

    protected function casts(): array
    {
        return [
            'scenario_id' => 'integer',
            'lang_index' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(TutorChatMessage::class, 'session_id')->orderBy('id');
    }
}
