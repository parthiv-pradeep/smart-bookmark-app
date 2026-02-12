export interface Bookmark {
    id: string;
    user_id: string;
    url: string;
    title: string;
    description?: string;
    image_url?: string;
    category?: string;
    tags?: string[];
    created_at: string;
    updated_at: string;
}

export type NewBookmark = Omit<Bookmark, 'id' | 'created_at' | 'updated_at' | 'user_id'>;
