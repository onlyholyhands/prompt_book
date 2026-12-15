<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prompt extends Model
{
    use HasFactory;

    public const VISIBILITY_PERSONAL = 'personal';
    public const VISIBILITY_PUBLIC = 'public';

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'content',
        'category',
        'visibility',
    ];

    protected $attributes = [
        'visibility' => self::VISIBILITY_PERSONAL,
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function scopePublic(Builder $query): Builder
    {
        return $query->where('visibility', self::VISIBILITY_PUBLIC);
    }

    public function scopeVisibleTo(Builder $query, ?User $user): Builder
    {
        if (! $user) {
            return $query->where('visibility', self::VISIBILITY_PUBLIC);
        }

        return $query->where(function (Builder $q) use ($user) {
            $q->where('visibility', self::VISIBILITY_PUBLIC)
              ->orWhere('user_id', $user->id);
        });
    }
}
