# Prompt-Sharing Web App — Product & Architecture Specification

## 1. Overview & Scope

A web-based prompt-sharing platform accessible directly from the browser (no native app download required). Users can create profiles, draft and refine prompts in a rich editor, control prompt visibility, and engage with public prompts through likes and comments.

**Explicit Non-Goal:** This platform is strictly for authoring, organizing, and sharing prompts. It does **not** execute, test, or integrate with AI models.

---

## 2. Core Features

### 2.1 User Profiles & Authentication
- **Account & Profile Creation:** Users can register, sign in, and manage their profile (display name, username, optional bio, and optional profile picture/avatar).
- **Attribution on Posts:** Every prompt post displays the owner's name and profile picture (with a clean fallback initial/avatar when no picture is uploaded).

### 2.2 Prompt Editor
- **Rich Authoring Experience:** Dedicated editor for writing, formatting, and updating prompts (e.g., Markdown/structured blocks, variable placeholders like `{{topic}}`, copy-to-clipboard action, and clean preview).
- **Drafting & Editing:** Owners can edit their prompts at any time.

### 2.3 Visibility & Access Control
- **Default Visibility:** Newly created prompts default to **Personal** (visible only to the owner).
- **Configurable on Creation:** Users can choose **Personal** or **Public** while creating a prompt.
- **Toggleable Anytime:** Owners can switch a prompt between **Personal** and **Public** from the prompt view or dashboard.
- **Authorization Rules:**
  - `personal` prompts are strictly readable, editable, and deletable only by the owner.
  - `public` prompts are readable by everyone, while edit/delete/visibility-toggle permissions remain restricted to the owner.

### 2.4 Social Interactions
- **Likes:** Authenticated users can like/unlike public prompts (one like per user per prompt, with an accurate like count).
- **Comments:** Authenticated users can post comments under public prompts and delete their own comments (or prompt owners can moderate comments on their posts).

---

## 3. Data Model & Relations

```text
User (1) ────────< (N) Prompt
User (1) ────────< (N) Like >──────── (N) Prompt
User (1) ────────< (N) Comment >───── (N) Prompt
```

### Core Entities

| Entity | Key Fields | Notes |
|---|---|---|
| **User** | `id`, `name`, `username`, `email`, `password_hash`, `avatar_url` (nullable), `created_at` | Owns prompts, likes, and comments. |
| **Prompt** | `id`, `user_id` (FK), `title`, `content`, `visibility` (`personal` \| `public`, default `personal`), `likes_count`, `comments_count`, `created_at`, `updated_at` | Belongs to a `User`. Indexed on `(visibility, created_at)` and `(user_id, visibility)`. |
| **Like** | `id`, `user_id` (FK), `prompt_id` (FK), `created_at` | Unique constraint on `(user_id, prompt_id)`. |
| **Comment** | `id`, `user_id` (FK), `prompt_id` (FK), `body`, `created_at`, `updated_at` | Belongs to `User` and `Prompt`. |

---

## 4. System Architecture (Confirmed Stack)

- **Repository Layout:**
  - `backend/` — Laravel REST API (PHP)
  - `frontend/` — Next.js web application (App Router, TypeScript)
- **Frontend:** **Next.js** (App Router) serving the web UI, prompt editor, user profiles, and public/personal feeds.
- **Backend:** **Laravel** REST API with **Laravel Sanctum** for authentication, **Eloquent** ORM for relations, **Policies** for `personal` vs `public` visibility rules, and the **Storage** facade for profile pictures.
- **Database:** SQLite for zero-config local development; PostgreSQL or MySQL in production.
- **Media Storage:** Local `public` disk in development (`storage/app/public`); S3-compatible object storage in production for profile pictures.

---

## 5. Backend Decision: Laravel (Selected)

Laravel was selected over Python (Django/FastAPI) because this application is strictly a non-AI, relational social/CRUD platform. Laravel provides Sanctum auth, Eloquent relations (`User`, `Prompt`, `Like`, `Comment`), authorization policies, request validation, and file storage out of the box with minimal boilerplate.
