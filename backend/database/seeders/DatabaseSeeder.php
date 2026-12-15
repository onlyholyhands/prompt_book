<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Like;
use App\Models\Prompt;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $maya = User::create([
            'name' => 'Maya Lin',
            'username' => 'mayalin',
            'email' => 'maya@example.com',
            'password' => 'password123',
            'bio' => 'Technical writer and systems thinker collecting reusable writing and review prompts.',
        ]);

        $devon = User::create([
            'name' => 'Devon Brooks',
            'username' => 'devon',
            'email' => 'devon@example.com',
            'password' => 'password123',
            'bio' => 'Staff engineer sharing architecture, code review, and debugging prompts.',
        ]);

        $p1 = Prompt::create([
            'user_id' => $maya->id,
            'title' => 'Structured Technical Spec Reviewer',
            'description' => 'Reviews an RFC or engineering spec for missing edge cases, failure modes, and unclear assumptions.',
            'category' => 'Engineering',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
            'content' => "Act as a senior systems engineer reviewing the technical specification below.\n\nFocus on:\n1. Unstated assumptions and ambiguous requirements.\n2. Failure modes, retries, and data consistency risks.\n3. Missing observability or rollout/rollback steps.\n\nSpecification:\n{{spec_text}}\n\nReturn your feedback as:\n- Blocking questions\n- Suggested revisions\n- Minor notes",
        ]);

        $p2 = Prompt::create([
            'user_id' => $devon->id,
            'title' => 'Root-Cause Debugging Checklist',
            'description' => 'Turns a vague bug report and stack trace into a ranked set of hypotheses and verification steps.',
            'category' => 'Debugging',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
            'content' => "Given the following bug report and logs, propose the 3 most likely root causes ranked by probability.\n\nFor each hypothesis:\n- Explain the mechanism\n- List the exact check or log query to confirm or rule it out\n\nContext:\n{{bug_report}}\n\nLogs:\n{{logs}}",
        ]);

        $p3 = Prompt::create([
            'user_id' => $maya->id,
            'title' => 'Concise Release Notes Drafter',
            'description' => 'Converts a list of merged PR titles into user-facing release notes grouped by impact.',
            'category' => 'Writing',
            'visibility' => Prompt::VISIBILITY_PUBLIC,
            'content' => "Rewrite the following pull request titles into clear, user-facing release notes.\n\nGroup into: New, Improved, Fixed.\nAvoid internal jargon and keep each bullet under 18 words.\n\nMerged PRs:\n{{pr_list}}",
        ]);

        Prompt::create([
            'user_id' => $maya->id,
            'title' => 'Personal Weekly Retrospective',
            'description' => 'Private reflection template for end-of-week notes.',
            'category' => 'Productivity',
            'visibility' => Prompt::VISIBILITY_PERSONAL,
            'content' => "Summarize my week from these rough notes into:\n- Wins\n- What slowed me down\n- Top 3 priorities for next week\n\nNotes:\n{{weekly_notes}}",
        ]);

        Like::create(['user_id' => $devon->id, 'prompt_id' => $p1->id]);
        Like::create(['user_id' => $maya->id, 'prompt_id' => $p2->id]);

        Comment::create([
            'user_id' => $devon->id,
            'prompt_id' => $p1->id,
            'body' => 'The separation between blocking questions and minor notes keeps spec reviews focused.',
        ]);

        Comment::create([
            'user_id' => $maya->id,
            'prompt_id' => $p2->id,
            'body' => 'Using this for incident postmortems too—requiring a falsifiable check per hypothesis is great.',
        ]);
    }
}
