<?php

namespace Tests\Feature;

use App\Models\Prompt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PromptSharingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_fetch_profile(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Alex Rivera',
            'username' => 'alexr',
            'email' => 'alex@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.username', 'alexr')
            ->assertJsonStructure(['user', 'token']);

        $token = $response->json('token');

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'alex@example.com');
    }

    public function test_prompt_defaults_to_personal_and_is_hidden_from_others(): void
    {
        $owner = User::factory()->create(['username' => 'owner1']);
        $other = User::factory()->create(['username' => 'other1']);

        $create = $this->actingAs($owner)
            ->postJson('/api/prompts', [
                'title' => 'Private Draft',
                'content' => 'My private prompt body',
            ]);

        $create->assertCreated()
            ->assertJsonPath('data.visibility', Prompt::VISIBILITY_PERSONAL);

        $promptId = $create->json('data.id');

        // Not in public feed
        $this->getJson('/api/prompts')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // Other user cannot view personal prompt
        $this->actingAs($other)
            ->getJson("/api/prompts/{$promptId}")
            ->assertForbidden();

        // Owner can view it and toggle it public
        $this->actingAs($owner)
            ->patchJson("/api/prompts/{$promptId}/visibility")
            ->assertOk()
            ->assertJsonPath('data.visibility', Prompt::VISIBILITY_PUBLIC);

        // Now in public feed
        $this->getJson('/api/prompts')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_users_can_like_and_comment_on_public_prompt(): void
    {
        $owner = User::factory()->create(['username' => 'author']);
        $reader = User::factory()->create(['username' => 'reader']);

        $prompt = Prompt::create([
            'user_id' => $owner->id,
            'title' => 'Public Prompt',
            'content' => 'Summarize {{text}}',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
        ]);

        // Like
        $this->actingAs($reader)
            ->postJson("/api/prompts/{$prompt->id}/like")
            ->assertOk()
            ->assertJson([
                'liked' => true,
                'likes_count' => 1,
            ]);

        // Unlike
        $this->actingAs($reader)
            ->postJson("/api/prompts/{$prompt->id}/like")
            ->assertOk()
            ->assertJson([
                'liked' => false,
                'likes_count' => 0,
            ]);

        // Comment
        $commentRes = $this->actingAs($reader)
            ->postJson("/api/prompts/{$prompt->id}/comments", [
                'body' => 'Very helpful template!',
            ]);

        $commentRes->assertCreated()
            ->assertJsonPath('data.body', 'Very helpful template!')
            ->assertJsonPath('data.author.username', 'reader');

        $commentId = $commentRes->json('data.id');

        $this->getJson("/api/prompts/{$prompt->id}")
            ->assertOk()
            ->assertJsonCount(1, 'data.comments');

        $this->actingAs($reader)
            ->deleteJson("/api/comments/{$commentId}")
            ->assertOk();
    }

    public function test_user_can_upload_avatar_and_update_profile(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['username' => 'jdoe']);

        $this->actingAs($user)
            ->patchJson('/api/profile', [
                'name' => 'Jane Doe',
                'bio' => 'Prompt curator',
            ])
            ->assertOk()
            ->assertJsonPath('user.bio', 'Prompt curator');

        $file = UploadedFile::fake()->image('avatar.png', 200, 200);

        $this->actingAs($user)
            ->post('/api/profile/avatar', ['avatar' => $file])
            ->assertOk()
            ->assertJsonPath('user.name', 'Jane Doe');

        $this->assertNotNull($user->fresh()->avatar_path);
    }

    public function test_case_insensitive_username_and_email_validation(): void
    {
        User::factory()->create([
            'username' => 'alexr',
            'email' => 'alex@example.com',
        ]);

        $this->postJson('/api/auth/register', [
            'name' => 'Alex Duplicate',
            'username' => 'AlexR',
            'email' => 'ALEX@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['username', 'email']);
    }

    public function test_user_can_duplicate_public_prompt_as_personal_copy(): void
    {
        $owner = User::factory()->create(['username' => 'owner2']);
        $remixer = User::factory()->create(['username' => 'remixer']);

        $publicPrompt = Prompt::create([
            'user_id' => $owner->id,
            'title' => 'Code Review Checklist',
            'description' => 'Checks PRs',
            'content' => 'Review {{diff}}',
            'category' => 'Engineering',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
        ]);

        $privatePrompt = Prompt::create([
            'user_id' => $owner->id,
            'title' => 'Secret Draft',
            'content' => 'Private',
            'visibility' => Prompt::VISIBILITY_PERSONAL,
        ]);

        $this->actingAs($remixer)
            ->postJson("/api/prompts/{$privatePrompt->id}/duplicate")
            ->assertForbidden();

        $this->actingAs($remixer)
            ->postJson("/api/prompts/{$publicPrompt->id}/duplicate")
            ->assertCreated()
            ->assertJsonPath('data.title', 'Code Review Checklist (Copy)')
            ->assertJsonPath('data.visibility', Prompt::VISIBILITY_PERSONAL)
            ->assertJsonPath('data.owner.username', 'remixer');
    }

    public function test_search_escapes_like_wildcards(): void
    {
        $owner = User::factory()->create(['username' => 'searcher']);

        Prompt::create([
            'user_id' => $owner->id,
            'title' => '100% Coverage Guide',
            'content' => 'Test everything',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
        ]);

        Prompt::create([
            'user_id' => $owner->id,
            'title' => 'General Writing Helper',
            'content' => 'Write clearly',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
        ]);

        $this->getJson('/api/prompts?q=%25')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', '100% Coverage Guide');
    }
}
