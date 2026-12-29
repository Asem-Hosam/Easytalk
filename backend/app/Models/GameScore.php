<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GameScore extends Model
{
    protected $fillable = [
        'user_id',
        'game_key',
        'lang_index',
        'score',
        'words_solved',
        'xp_earned',
    ];

    protected function casts(): array
    {
        return [
            'lang_index' => 'integer',
            'score' => 'integer',
            'words_solved' => 'integer',
            'xp_earned' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
