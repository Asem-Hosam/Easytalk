<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyActivity extends Model
{
    protected $fillable = [
        'user_id',
        'lang_index',
        'activity_date',
        'seconds',
        'xp_earned',
    ];

    protected function casts(): array
    {
        return [
            'lang_index' => 'integer',
            'seconds' => 'integer',
            'xp_earned' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
