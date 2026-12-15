<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prompt;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $request, string $username): JsonResponse
    {
        $profileUser = User::where('username', strtolower($username))->firstOrFail();
        $viewer = auth('sanctum')->user();
        $isOwner = $viewer && $viewer->id === $profileUser->id;

        $query = $profileUser->prompts()
            ->with('user:id,name,username,avatar_path')
            ->withCount(['likes', 'comments'])
            ->latest();

        if (! $isOwner) {
            $query->where('visibility', Prompt::VISIBILITY_PUBLIC);
        }

        $prompts = $query->get();
        $likedIds = $viewer
            ? $viewer->likes()->whereIn('prompt_id', $prompts->pluck('id'))->pluck('prompt_id')->flip()
            : collect();

        return response()->json([
            'profile' => [
                'id' => $profileUser->id,
                'name' => $profileUser->name,
                'username' => $profileUser->username,
                'bio' => $profileUser->bio,
                'avatar_url' => $profileUser->avatar_url,
                'created_at' => $profileUser->created_at,
                'is_owner' => $isOwner,
            ],
            'prompts' => $prompts->map(fn (Prompt $p) => PromptController::formatPrompt($p, $likedIds->has($p->id))),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($request->has('username') && is_string($request->input('username'))) {
            $request->merge(['username' => strtolower(trim($request->input('username')))]);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'username' => [
                'sometimes',
                'required',
                'string',
                'min:3',
                'max:40',
                'alpha_dash',
                Rule::unique('users', 'username')->ignore($user->id),
            ],
            'bio' => ['nullable', 'string', 'max:500'],
        ]);

        $user->update($data);

        return response()->json([
            'user' => $user->fresh(),
        ]);
    }

    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $user = $request->user();

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $path = $request->file('avatar')->store('avatars', 'public');
        $user->update(['avatar_path' => $path]);

        return response()->json([
            'user' => $user->fresh(),
        ]);
    }

    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
            $user->update(['avatar_path' => null]);
        }

        return response()->json([
            'user' => $user->fresh(),
        ]);
    }
}
