import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const postOut = z.object({
  id: z.number(), headline: z.string(), summary: z.string(), source: z.string(),
  likes: z.number(), comments: z.number(), mediaType: z.string(), url: z.string(),
  postedOn: z.string(), imageKey: z.string().nullable(),
});
const ideaOut = z.object({
  id: z.number(), title: z.string(), kind: z.string(), note: z.string(), status: z.string(),
});

// Real snapshot read from @knit_takkars on 27 Dec 2026, 9:41 pm IST.
const SEED_POSTS = [
  { headline: "He left school. Now he helps thousands learn!", summary: "K. P. Ramasamy started small with borrowed money. Today KPR Mill gives work and education to thousands of women. Small start, big heart!", source: "Moneycontrol", likes: 1, comments: 0, mediaType: "Carousel · 4 slides", url: "https://www.instagram.com/p/DhdPQOcD-B4/", postedOn: "2026-12-27", imageKey: "kpr" },
  { headline: "Good news for Tiruppur knit!", summary: "Tiruppur knit exports to America and Europe may grow 15–20% in 3 years. New trade deals can bring more orders and more hope.", source: "The Hindu BusinessLine, 25 Dec 2026", likes: 1, comments: 0, mediaType: "Trending news", url: "https://www.instagram.com/p/DhdNNJpj87s/", postedOn: "2026-12-27", imageKey: "trending" },
  { headline: "One man. One machine. One city changed!", summary: "Sunday Special: Gulam Kadar helped shape Tiruppur's knitwear journey, a step that helped turn the city into a global knitwear hub.", source: "UNIDO · Tiruppur Exporters' Association", likes: 3, comments: 0, mediaType: "Sunday Special", url: "https://www.instagram.com/p/DhcRaCzDPWn/", postedOn: "2026-12-27", imageKey: null },
  { headline: "A whole garment, knitted in one go!", summary: "Whole-garment knitting makes a complete, seamless garment directly on the machine, without separate sewing.", source: "TexData International", likes: 5, comments: 0, mediaType: "Wonder", url: "https://www.instagram.com/p/Dhb4yVkjuF3/", postedOn: "2026-12-26", imageKey: null },
  { headline: "Tiruppur Knit Hits ₹46,000 Crore Record!", summary: "About 60% of India's knitwear exports come from this one cluster, reaching 50+ countries. Small loops, big dreams.", source: "Blitz India Media, The Hindu BusinessLine", likes: 6, comments: 0, mediaType: "Trending news", url: "https://www.instagram.com/p/Dhamb4uj-rU/", postedOn: "2026-12-26", imageKey: null },
  { headline: "Herringbone Knit is Back in Trend!", summary: "Our first post. Wide zigzag look gives a premium feel — this season, texture speaks louder than print.", source: "newnarwhal.com", likes: 6, comments: 0, mediaType: "First post", url: "https://www.instagram.com/p/DhZ2Hjkk__i/", postedOn: "2026-12-26", imageKey: null },
];

async function ensureSeed(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const existing = await db.select().from(schema.snapshot).limit(1);
  if (existing.length) return;
  await db.insert(schema.snapshot).values({
    id: 1, username: "knit_takkars", followers: 16, following: 24, postCount: 8,
    bio: "Knitted headlines with flavour · Daily knit update | Karthi / Santhosh",
    checkedAt: new Date("2026-12-27T21:41:58+05:30"),
  });
  await db.insert(schema.posts).values(SEED_POSTS);
}

export const Actions = {
  getDashboard: defineAction({
    description: "Returns the Knit Takkars followers, posts and draft ideas.",
    request: z.object({}),
    response: z.object({
      username: z.string(), followers: z.number(), following: z.number(), postCount: z.number(),
      bio: z.string(), checkedAt: z.string(), posts: z.array(postOut), ideas: z.array(ideaOut),
    }),
    async handler(ctx) {
      await ensureSeed(ctx);
      const db = ctx.db<typeof schema>();
      const [snap] = await db.select().from(schema.snapshot).limit(1);
      const postRows = await db.select().from(schema.posts).orderBy(desc(schema.posts.postedOn), asc(schema.posts.id));
      const ideaRows = await db.select().from(schema.ideas).orderBy(asc(schema.ideas.id));
      return {
        username: snap?.username ?? "knit_takkars",
        followers: snap?.followers ?? 0,
        following: snap?.following ?? 0,
        postCount: snap?.postCount ?? 0,
        bio: snap?.bio ?? "",
        checkedAt: (snap?.checkedAt ?? new Date()).toISOString(),
        posts: postRows.map((p) => ({ ...p })),
        ideas: ideaRows.map((i) => ({ id: i.id, title: i.title, kind: i.kind, note: i.note, status: i.status })),
      };
    },
  }),

  refreshFromInstagram: defineAction({
    description: "Asks Muse to re-read @knit_takkars on Instagram and update followers and posts.",
    request: z.object({}),
    response: z.object({ ok: z.boolean(), message: z.string() }),
    async handler(ctx) {
      const res = await ctx.agent.spawnTask(
        "Refresh the Knit Takkars space (slug: knit-takkars) from Instagram. Read the connected Instagram account profile and its latest 20 posts using the Instagram connector. Confirm the username is knit_takkars. Then call the knit-takkars space action saveSnapshot with: username, followers, following, postCount, bio (plain text), and posts (newest first; each with headline = first caption line without emoji, summary = 1-2 simple-English lines in your own words, source = source named in caption or 'Instagram', likes, comments, mediaType, url, postedOn as YYYY-MM-DD in Asia/Kolkata, imageKey null unless the headline matches the KPR Ramasamy carousel ('kpr') or the Tiruppur exports trending post ('trending')). Do not post, like, follow or change anything on Instagram. Only read and save.",
        { expectsAction: "saveSnapshot", dedupeKey: "knit-takkars-refresh" },
      );
      return res.ok
        ? { ok: true, message: "Checking Instagram now. New numbers will appear here in a minute." }
        : { ok: false, message: "Could not start the check. Try again in a little while." };
    },
  }),

  saveSnapshot: defineAction({
    description: "Saves fresh Instagram followers and posts for Knit Takkars.",
    request: z.object({
      username: z.string().min(1), followers: z.number().int().min(0),
      following: z.number().int().min(0), postCount: z.number().int().min(0),
      bio: z.string().max(300),
      posts: z.array(z.object({
        headline: z.string().min(1).max(200), summary: z.string().max(500),
        source: z.string().max(200), likes: z.number().int().min(0),
        comments: z.number().int().min(0), mediaType: z.string().max(60),
        url: z.string().url(), postedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        imageKey: z.string().nullable().optional(),
      })).max(20),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      if (args.username !== "knit_takkars" || args.posts.length === 0) return { ok: false };
      const db = ctx.db<typeof schema>();
      await ensureSeed(ctx);
      await db.update(schema.snapshot).set({
        followers: args.followers, following: args.following, postCount: args.postCount,
        bio: args.bio, checkedAt: new Date(),
      }).where(eq(schema.snapshot.id, 1));
      await db.delete(schema.posts);
      await db.insert(schema.posts).values(args.posts.map((p) => ({ ...p, imageKey: p.imageKey ?? null })));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addIdea: defineAction({
    description: "Adds a new Knit Takkars post idea to the draft list.",
    request: z.object({
      title: z.string().trim().min(1).max(140),
      kind: z.enum(["Trending news", "Human story", "Light comedy", "Wonder"]),
      note: z.string().trim().max(300).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.ideas).values({ ...args, status: "Idea" }).returning();
      ctx.invalidateQueries();
      return { id: row?.id ?? 0 };
    },
  }),

  setIdeaStatus: defineAction({
    description: "Moves a Knit Takkars idea to Idea, Draft ready, Approved or Posted.",
    request: z.object({
      id: z.number().int(),
      status: z.enum(["Idea", "Draft ready", "Approved", "Posted"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.update(schema.ideas).set({ status: args.status }).where(eq(schema.ideas.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteIdea: defineAction({
    description: "Deletes a Knit Takkars post idea.",
    request: z.object({ id: z.number().int() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.ideas).where(eq(schema.ideas.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
