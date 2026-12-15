export interface OwnerSummary {
  id: number;
  name: string;
  username: string;
  avatar_url: string | null;
}

export interface User extends OwnerSummary {
  email: string;
  bio: string | null;
  created_at: string;
}

export interface PromptComment {
  id: number;
  body: string;
  created_at: string;
  author: OwnerSummary;
}

export type PromptVisibility = "personal" | "public";

export interface Prompt {
  id: number;
  title: string;
  description: string | null;
  content: string;
  category: string | null;
  visibility: PromptVisibility;
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
  created_at: string;
  updated_at: string;
  owner: OwnerSummary;
  comments?: PromptComment[];
}

export interface PaginatedPrompts {
  data: Prompt[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface ProfileResponse {
  profile: OwnerSummary & {
    bio: string | null;
    created_at: string;
    is_owner: boolean;
  };
  prompts: Prompt[];
}
