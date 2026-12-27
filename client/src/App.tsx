import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import logo from "./assets/logo.webp";
import kprImg from "./assets/kpr.jpg";
import trendingImg from "./assets/trending.jpg";

const FIELDS = actionFields<typeof Actions>();
type Dash = ApiResponse<typeof api, "getDashboard">;
type Post = Dash["posts"][number];
const KINDS = ["Trending news", "Human story", "Light comedy", "Wonder"] as const;
const STATUSES = ["Idea", "Draft ready", "Approved", "Posted"] as const;
const IMAGES: Record<string, string> = { kpr: kprImg, trending: trendingImg };

function fmtDate(iso: string) {
  const [y = 2026, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function App() {
  const qc = useQueryClient();
  const dash = useQuery({ queryKey: ["dashboard"], queryFn: () => api.getDashboard({}) });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["dashboard"] });
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("Trending news");
  const [note, setNote] = useState("");
  const [titleError, setTitleError] = useState("");

  const refresh = useMutation({
    mutationFn: () => api.refreshFromInstagram({}),
    onSuccess: (r) => setNotice(r.message),
    onError: () => setNotice("Could not start the check. Try again."),
  });
  const addIdea = useMutation({
    mutationFn: () => api.addIdea({ title: title.trim(), kind, note: note.trim() }),
    onSuccess: () => { setTitle(""); setNote(""); setNotice("Idea saved. We will make it a draft together."); },
    onError: (e) => setNotice(e instanceof Error ? e.message : "Could not save the idea."),
    onSettled: invalidate,
  });
  const setStatus = useMutation({
    mutationFn: (v: { id: number; status: (typeof STATUSES)[number] }) => api.setIdeaStatus(v),
    onError: () => setNotice("Could not update. Try again."),
    onSettled: invalidate,
  });
  const delIdea = useMutation({
    mutationFn: (id: number) => api.deleteIdea({ id }),
    onError: () => setNotice("Could not delete. Try again."),
    onSettled: invalidate,
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setTitleError("Write the idea in simple English first."); return; }
    setTitleError("");
    addIdea.mutate();
  }

  const data = dash.data;
  const pct = data ? Math.min(100, Math.round((data.followers / 100) * 100)) : 0;
  const todayPosts = data?.posts.filter((p) => p.postedOn === data.posts[0]?.postedOn) ?? [];
  const totalLikes = data?.posts.reduce((s, p) => s + p.likes, 0) ?? 0;
  const best = data?.posts.reduce<Post | undefined>((b, p) => (!b || p.likes > b.likes ? p : b), undefined);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-16">
        {/* Hero: followers to 100 */}
        <section className="pt-6">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Knit Takkars logo" className="h-20 w-20 shrink-0 rounded-3xl object-cover shadow" />
            <div className="min-w-0">
              <h1 className="text-2xl font-black leading-tight">Knit Takkars 🧶</h1>
              <a href="https://www.instagram.com/knit_takkars/" target="_blank" rel="noreferrer"
                className="text-lg font-bold text-[var(--accent)] underline">
                @{data?.username ?? "knit_takkars"}
              </a>
              <p className="text-base text-[var(--dim)]">{data?.bio ?? "Knitted headlines with flavour"}</p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-6xl font-black leading-none">{data?.followers ?? "–"}</p>
                <p className="mt-1 text-lg font-bold">followers</p>
              </div>
              <p className="text-right text-lg font-bold text-[var(--accent)]">
                First target<br /><span className="text-3xl font-black">100</span>
              </p>
            </div>
            <div className="mt-4 h-4 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar"
              aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to 100 followers">
              <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-base font-medium">
              {data ? `${100 - data.followers} more to go. Then we start Knit Takkars Family broadcast channel. 💚` : "Loading…"}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => refresh.mutate()} disabled={refresh.isPending}
                className="min-h-11 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-60">
                {refresh.isPending ? "Checking…" : "↻ Check Instagram"}
              </button>
              {data && (
                <span className="text-sm text-[var(--dim)]">
                  Last checked {new Date(data.checkedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                </span>
              )}
            </div>
            {notice && <p role="status" className="mt-3 text-base font-medium text-[var(--accent)]">{notice}</p>}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              { n: data?.postCount ?? "–", label: "posts" },
              { n: totalLikes, label: "likes here" },
              { n: data?.following ?? "–", label: "following" },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl bg-[var(--surface)] px-2 py-4 shadow-sm">
                <p className="text-3xl font-black">{s.n}</p>
                <p className="text-sm font-bold text-[var(--dim)]">{s.label}</p>
              </div>
            ))}
          </div>
          {best && (
            <p className="mt-4 text-lg font-medium">
              ⭐ Best so far: <span className="font-bold text-[var(--accent)]">{best.headline}</span> — {best.likes} likes.
            </p>
          )}
        </section>

        {dash.isPending && <p className="py-10 text-lg">Loading your posts…</p>}
        {dash.error && <p className="py-10 text-lg font-bold">Could not load. Pull to try again, buddy.</p>}

        {/* Latest day */}
        {data && todayPosts.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-black">Latest posts · {fmtDate(todayPosts[0]?.postedOn ?? "")}</h2>
            <p className="mt-1 text-base text-[var(--dim)]">{todayPosts.length} posts. Tap a post to open Instagram.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {todayPosts.map((p) => <PostCard key={p.id} post={p} big />)}
            </div>
          </section>
        )}

        {/* All posts */}
        {data && (
          <section className="mt-10">
            <h2 className="text-2xl font-black">All our posts</h2>
            <div className="mt-4 space-y-3">
              {data.posts.map((p) => (
                <a key={p.id} href={p.url} target="_blank" rel="noreferrer"
                  className="block rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-lg font-bold leading-snug">{p.headline}</p>
                    <span className="shrink-0 rounded-full bg-[var(--bg)] px-3 py-1 text-sm font-bold text-[var(--accent)]">♥ {p.likes}</span>
                  </div>
                  <p className="mt-1 text-base">{p.summary}</p>
                  <p className="mt-2 text-sm text-[var(--dim)]">
                    {fmtDate(p.postedOn)} · {p.mediaType} · Source: {p.source}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Draft planner */}
        <section className="mt-12">
          <h2 className="text-2xl font-black">Tomorrow's draft 🧶</h2>
          <p className="mt-1 text-base text-[var(--dim)]">
            Daily draft around 7 pm. Current and trending news first. Human story next. You approve, then only we post.
          </p>
          <form onSubmit={submit} className="mt-4 rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
            <label htmlFor="idea-title" className="text-base font-bold">New post idea</label>
            <input id="idea-title" {...FIELDS.addIdea.title} value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Worker to owner human story"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-lg" />
            {titleError && <p className="mt-1 text-base font-medium text-red-600">{titleError}</p>}
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Idea type">
              {KINDS.map((k) => (
                <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
                  className={`min-h-11 rounded-full px-4 text-base font-bold ${kind === k ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--bg)] text-[var(--text)]"}`}>
                  {k}
                </button>
              ))}
            </div>
            <label htmlFor="idea-note" className="mt-4 block text-base font-bold">Note / source link (if you have)</label>
            <input id="idea-note" {...FIELDS.addIdea.note} value={note}
              onChange={(e) => setNote(e.target.value)} placeholder="Optional"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-lg" />
            <button type="submit" disabled={addIdea.isPending}
              className="mt-4 min-h-12 w-full rounded-full bg-[var(--accent)] text-lg font-black text-[var(--on-accent)] disabled:opacity-60">
              {addIdea.isPending ? "Saving…" : "Save idea"}
            </button>
          </form>

          {data && data.ideas.length === 0 && (
            <p className="mt-4 text-lg">No ideas saved yet. Add the first one above, buddy.</p>
          )}
          <div className="mt-4 space-y-3">
            {data?.ideas.map((idea) => (
              <div key={idea.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-lg font-bold">{idea.title}</p>
                <p className="text-sm font-bold text-[var(--accent)]">{idea.kind} · {idea.status}</p>
                {idea.note && <p className="mt-1 break-words text-base">{idea.note}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {STATUSES.filter((s) => s !== idea.status).map((s) => (
                    <button key={s} type="button" aria-label={`Mark ${idea.title} as ${s}`}
                      onClick={() => setStatus.mutate({ id: idea.id, status: s })}
                      className="min-h-10 rounded-full bg-[var(--bg)] px-4 text-sm font-bold">
                      {s}
                    </button>
                  ))}
                  <button type="button" aria-label={`Delete idea ${idea.title}`}
                    onClick={() => delIdea.mutate(idea.id)}
                    className="min-h-10 rounded-full bg-red-50 px-4 text-sm font-bold text-red-700">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Our formula */}
        <section className="mt-12 rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="text-2xl font-black">Our post formula</h2>
          <ul className="mt-3 space-y-2 text-lg font-medium">
            <li>💚 Simple English. Big, clear content letters. Headline normal size.</li>
            <li>📰 Current and trending news first. Human stories that touch the heart.</li>
            <li>✍️ Headline + one paragraph, 3–4 lines. Important words in <span className="font-black text-[var(--accent)]">green</span>.</li>
            <li>🔍 Double-check every news claim. Source at the bottom, always.</li>
            <li>🚫 No brand name, no ticks, no extra decoration. Content only.</li>
            <li>😊 Every post must make someone smile, learn, wonder or feel good.</li>
          </ul>
          <div className="mt-5 space-y-2" aria-label="Content mix">
            {[
              { label: "Sweet knit news", pct: 40 },
              { label: "Light factory comedy", pct: 25 },
              { label: "Wonder / transformation", pct: 20 },
              { label: "Meaningful / motivational", pct: 15 },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-3">
                <span className="w-44 shrink-0 text-base font-bold">{m.label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full bg-[var(--accent)]" style={{ width: `${m.pct}%` }} />
                </div>
                <span className="w-10 text-right text-base font-black">{m.pct}%</span>
              </div>
            ))}
          </div>
          <p className="mt-5 text-base text-[var(--dim)]">
            Started 26 Dec 2026. Our little textile media company — Karthi with Muse. 🧶
          </p>
          <p className="mt-2 text-base">
            Our code lives on GitHub:{" "}
            <a href="https://github.com/karthikeyan-tech-lab/Knittakkers" target="_blank" rel="noreferrer"
              className="font-bold text-[var(--accent)] underline">
              karthikeyan-tech-lab/Knittakkers
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}

function PostCard({ post, big }: { post: Post; big?: boolean }) {
  const img = post.imageKey ? IMAGES[post.imageKey] : undefined;
  return (
    <a href={post.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
      {img && <img src={img} alt={post.headline} className={`w-full object-cover ${big ? "aspect-[4/5]" : "aspect-square"}`} />}
      <div className="p-4">
        <p className="text-sm font-black uppercase tracking-wide text-[var(--accent)]">{post.mediaType}</p>
        <p className="mt-1 text-xl font-black leading-snug">{post.headline}</p>
        <p className="mt-2 text-lg leading-snug">{post.summary}</p>
        <p className="mt-3 text-sm text-[var(--dim)]">♥ {post.likes} · Source: {post.source}</p>
      </div>
    </a>
  );
}
