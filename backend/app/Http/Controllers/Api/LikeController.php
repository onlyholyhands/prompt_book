<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prompt;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class LikeController extends Controller
{
    public function toggle(Request $request, Prompt $prompt): JsonResponse
    {
        Gate::authorize('view', $prompt);

        $user = $request->user();
        $existing = $prompt->likes()->where('user_id', $user->id)->first();

        if ($existing) {
            $existing->delete();
            $liked = false;
        } else {
            try {
                $prompt->likes()->create(['user_id' => $user->id]);
            } catch (QueryException) {
                // Concurrent request already inserted the like row.
            }
            $liked = true;
        }

        return response()->json([
            'liked' => $liked,
            'likes_count' => $prompt->likes()->count(),
        ]);
    }
}
