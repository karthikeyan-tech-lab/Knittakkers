DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE snapshot (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL,
  followers INTEGER NOT NULL,
  following INTEGER NOT NULL,
  post_count INTEGER NOT NULL,
  bio TEXT NOT NULL,
  checked_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  source TEXT NOT NULL,
  likes INTEGER NOT NULL,
  comments INTEGER NOT NULL,
  media_type TEXT NOT NULL,
  url TEXT NOT NULL,
  posted_on TEXT NOT NULL,
  image_key TEXT
);
--> statement-breakpoint
CREATE TABLE ideas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  note TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
