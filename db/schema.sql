-- Instagram Bookmarks Database Schema
-- Cloudflare D1 (SQLite)

CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ig_post_id TEXT NOT NULL UNIQUE, -- Instagram post shortcode
    ig_post_url TEXT NOT NULL,
    post_type TEXT NOT NULL, -- 'post', 'reel', 'carousel'
    caption TEXT,
    thumbnail_url TEXT,
    author_username TEXT,
    author_profile_pic TEXT,
    tags TEXT, -- Comma-separated: motivation,funny,storytelling,IRL-useful,travel,AI
    has_visited BOOLEAN DEFAULT 0,
    saved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster filtering
CREATE INDEX IF NOT EXISTS idx_tags ON bookmarks(tags);
CREATE INDEX IF NOT EXISTS idx_has_visited ON bookmarks(has_visited);
CREATE INDEX IF NOT EXISTS idx_saved_at ON bookmarks(saved_at DESC);
CREATE INDEX IF NOT EXISTS idx_ig_post_id ON bookmarks(ig_post_id);
