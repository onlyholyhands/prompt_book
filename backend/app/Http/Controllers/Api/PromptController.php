<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prompt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class PromptController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $viewer = auth('sanctum')->user();

        $query = Prompt::query()
            ->public()
            ->with('user:id,name,username,avatar_path')
            ->withCount(['likes', 'comments']);

        if ($search = trim((string) $request->query('q', ''))) {
            $this->applySearch($query, $search);
        }

        if ($category = trim((string) $request->query('category', ''))) {
            $query->where('category', $category);
        }

        $sort = $request->query('sort', 'latest');
        if ($sort === 'popular') {
            $query->orderByDesc('likes_count')->latest();
        } else {
            $query->latest();
        }

        $paginator = $query->paginate(12);
        $prompts = collect($paginator->items());
        $likedIds = $viewer
            ? $viewer->likes()->whereIn('prompt_id', $prompts->pluck('id'))->pluck('prompt_id')->flip()
            : collect();

        return response()->json([
            'data' => $prompts->map(fn (Prompt $p) => self::formatPrompt($p, $likedIds->has($p->id))),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function mine(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = $user->prompts()
            ->with('user:id,name,username,avatar_path')
            ->withCount(['likes', 'comments'])
            ->latest();

        if ($visibility = $request->query('visibility')) {
            if (in_array($visibility, [Prompt::VISIBILITY_PERSONAL, Prompt::VISIBILITY_PUBLIC], true)) {
                $query->where('visibility', $visibility);
            }
        }

        if ($search = trim((string) $request->query('q', ''))) {
            $this->applySearch($query, $search);
        }

        $prompts = $query->get();
        $likedIds = $user->likes()->whereIn('prompt_id', $prompts->pluck('id'))->pluck('prompt_id')->flip();

        return response()->json([
            'data' => $prompts->map(fn (Prompt $p) => self::formatPrompt($p, $likedIds->has($p->id))),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string', 'max:20000'],
            'category' => ['nullable', 'string', 'max:50'],
            'visibility' => ['sometimes', Rule::in([Prompt::VISIBILITY_PERSONAL, Prompt::VISIBILITY_PUBLIC])],
        ]);

        $prompt = $request->user()->prompts()->create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'content' => $data['content'],
            'category' => $data['category'] ?? null,
            'visibility' => $data['visibility'] ?? Prompt::VISIBILITY_PERSONAL,
        ]);

        $prompt->load('user:id,name,username,avatar_path')->loadCount(['likes', 'comments']);

        return response()->json([
            'data' => self::formatPrompt($prompt, false),
        ], 201);
    }

    public function show(Request $request, Prompt $prompt): JsonResponse
    {
        $viewer = auth('sanctum')->user();
        Gate::forUser($viewer)->authorize('view', $prompt);

        $prompt->load([
            'user:id,name,username,avatar_path',
            'comments' => fn ($q) => $q->with('user:id,name,username,avatar_path')->latest(),
        ])->loadCount(['likes', 'comments']);

        $liked = $viewer
            ? $viewer->likes()->where('prompt_id', $prompt->id)->exists()
            : false;

        return response()->json([
            'data' => self::formatPrompt($prompt, $liked, includeComments: true),
        ]);
    }

    public function update(Request $request, Prompt $prompt): JsonResponse
    {
        Gate::authorize('update', $prompt);

        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:500'],
            'content' => ['sometimes', 'required', 'string', 'max:20000'],
            'category' => ['nullable', 'string', 'max:50'],
            'visibility' => ['sometimes', Rule::in([Prompt::VISIBILITY_PERSONAL, Prompt::VISIBILITY_PUBLIC])],
        ]);

        $prompt->update($data);
        $prompt->load('user:id,name,username,avatar_path')->loadCount(['likes', 'comments']);

        $liked = $request->user()->likes()->where('prompt_id', $prompt->id)->exists();

        return response()->json([
            'data' => self::formatPrompt($prompt, $liked),
        ]);
    }

    public function toggleVisibility(Request $request, Prompt $prompt): JsonResponse
    {
        Gate::authorize('update', $prompt);

        $data = $request->validate([
            'visibility' => ['sometimes', Rule::in([Prompt::VISIBILITY_PERSONAL, Prompt::VISIBILITY_PUBLIC])],
        ]);

        $nextVisibility = $data['visibility'] ?? (
            $prompt->visibility === Prompt::VISIBILITY_PUBLIC
                ? Prompt::VISIBILITY_PERSONAL
                : Prompt::VISIBILITY_PUBLIC
        );

        $prompt->update(['visibility' => $nextVisibility]);
        $prompt->load('user:id,name,username,avatar_path')->loadCount(['likes', 'comments']);

        $liked = $request->user()->likes()->where('prompt_id', $prompt->id)->exists();

        return response()->json([
            'data' => self::formatPrompt($prompt, $liked),
        ]);
    }

    public function duplicate(Request $request, Prompt $prompt): JsonResponse
    {
        Gate::authorize('view', $prompt);

        $copy = $request->user()->prompts()->create([
            'title' => mb_substr($prompt->title, 0, 153) . ' (Copy)',
            'description' => $prompt->description,
            'content' => $prompt->content,
            'category' => $prompt->category,
            'visibility' => Prompt::VISIBILITY_PERSONAL,
        ]);

        $copy->load('user:id,name,username,avatar_path')->loadCount(['likes', 'comments']);

        return response()->json([
            'data' => self::formatPrompt($copy, false),
        ], 201);
    }

    public function destroy(Prompt $prompt): JsonResponse
    {
        Gate::authorize('delete', $prompt);
        $prompt->delete();

        return response()->json(['message' => 'Prompt deleted.']);
    }

    private function applySearch(Builder $query, string $search): void
    {
        $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search);
        $pattern = "%{$escaped}%";

        $query->where(function (Builder $q) use ($pattern) {
            $q->whereRaw("title LIKE ? ESCAPE '!'", [$pattern])
              ->orWhereRaw("description LIKE ? ESCAPE '!'", [$pattern])
              ->orWhereRaw("content LIKE ? ESCAPE '!'", [$pattern]);
        });
    }

    public static function formatPrompt(Prompt $prompt, bool $likedByMe, bool $includeComments = false): array
    {
        $payload = [
            'id' => $prompt->id,
            'title' => $prompt->title,
            'description' => $prompt->description,
            'content' => $prompt->content,
            'category' => $prompt->category,
            'visibility' => $prompt->visibility,
            'likes_count' => $prompt->likes_count ?? 0,
            'comments_count' => $prompt->comments_count ?? 0,
            'liked_by_me' => $likedByMe,
            'created_at' => $prompt->created_at,
            'updated_at' => $prompt->updated_at,
            'owner' => [
                'id' => $prompt->user->id,
                'name' => $prompt->user->name,
                'username' => $prompt->user->username,
                'avatar_url' => $prompt->user->avatar_url,
            ],
        ];

        if ($includeComments) {
            $payload['comments'] = $prompt->comments->map(fn ($c) => [
                'id' => $c->id,
                'body' => $c->body,
                'created_at' => $c->created_at,
                'author' => [
                    'id' => $c->user->id,
                    'name' => $c->user->name,
                    'username' => $c->user->username,
                    'avatar_url' => $c->user->avatar_url,
                ],
            ])->values();
        }

        return $payload;
    }
}
