import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const snapshot = sqliteTable("snapshot", {
  id: integer("id").primaryKey(),
  username: text("username").notNull(),
  followers: integer("followers").notNull(),
  following: integer("following").notNull(),
  postCount: integer("post_count").notNull(),
  bio: text("bio").notNull(),
  checkedAt: integer("checked_at", { mode: "timestamp_ms" }).notNull(),
});

export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  headline: text("headline").notNull(),
  summary: text("summary").notNull(),
  source: text("source").notNull(),
  likes: integer("likes").notNull(),
  comments: integer("comments").notNull(),
  mediaType: text("media_type").notNull(),
  url: text("url").notNull(),
  postedOn: text("posted_on").notNull(),
  imageKey: text("image_key"),
});

export const ideas = sqliteTable("ideas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  kind: text("kind", { enum: ["Trending news", "Human story", "Light comedy", "Wonder"] }).notNull(),
  note: text("note").notNull(),
  status: text("status", { enum: ["Idea", "Draft ready", "Approved", "Posted"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
