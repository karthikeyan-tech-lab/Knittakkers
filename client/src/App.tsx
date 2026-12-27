import { useEffect, useState, type FormEvent } from "react";
import { dashboard, type Idea, type Post } from "./data";

const KINDS = ["Trending news", "Human story", "Light comedy", "Wonder"] as const;
const STATUSES = ["Idea", "Draft ready", "Approved", "Posted"] as const;
const IDEAS_KEY = "knit-takkars-ideas";

function fmtDate(iso: string) {
  const [y = 2026, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function App() {
  const data = dashboard;
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("Trending news");
  const [note, setNote] = useState("");
  const [titleError, setTitleError] = useState("");
  const [ideas, setIdeas] = useState<Idea[]>(() => {
    try {
      const raw = localStorage.getItem(IDEAS_KEY);
      return raw ? (JSON.parse(raw) as Idea[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(IDEAS_KEY, JSON.stringify(ideas)); } catch { /* private mode */ }
  }, [ideas]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setTitleError("Write the idea in simple English first."); return; }
    setTitleError("");
    setIdeas((prev) => [...prev, { id: Date.now(), title: title.trim(), kind, note: note.trim(), status: "Idea" }]);
    setTitle("");
    setNote("");
    setNotice("Idea saved in this browser. We will make it a draft together.");
  }

  const pct = Math.min(100, Math.round((data.followers / 100) * 100));
  const todayPosts = data.posts.filter((p) => p.postedOn === data.posts[0]?.postedOn);
  const totalLikes = data.posts.reduce((s, p) => s + p.likes, 0);
  const best = data.posts.reduce<Post | undefined>((b, p) => (!b || p.likes > b.likes ? p : b), undefined);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto w-full max-w-3xl px-4 pb-16">
        {/* Hero: followers to 100 */}
        <section className="pt-6">
          <div className="flex items-center gap-4">
            <div aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[#ffe45e] text-5xl shadow">🧶</div>
            <div className="min-w-0">
              <h1 className="text-2xl font-black leading-tight">Knit Takkars 🧶</h1>
              <a href="https://www.instagram.com/knit_takkars/" target="_blank" rel="noreferrer"
                className="text-lg font-bold text-[var(--accent)] underline">
                @{data.username}
              </a>
              <p className="text-base text-[var(--dim)]">{data.bio.split("\n").slice(1).join(" · ")}</p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-6xl font-black leading-none">{data.followers}</p>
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
              {`${100 - data.followers} more to go. Then we start Knit Takkars Family broadcast channel. 💚`}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a href="https://www.instagram.com/knit_takkars/" target="_blank" rel="noreferrer"
                className="flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]">
                Open Instagram
              </a>
              <span className="text-sm text-[var(--dim)]">
                Snapshot checked {new Date(data.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}. Live refresh stays in our Muse Space.
              </span>
            </div>
            {notice && <p role="status" className="mt-3 text-base font-medium text-[var(--accent)]">{notice}</p>}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              { n: data.postCount, label: "posts" },
              { n: totalLikes, label: "likes here" },
              { n: data.following, label: "following" },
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

        {/* Latest day */}
        {todayPosts.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-black">Latest posts · {fmtDate(todayPosts[0]?.postedOn ?? "")}</h2>
            <p className="mt-1 text-base text-[var(--dim)]">{todayPosts.length} posts. Tap a post to open Instagram.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {todayPosts.map((p) => <PostCard key={p.id} post={p} big />)}
            </div>
          </section>
        )}

        {/* All posts */}
        {(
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
            <input id="idea-title" value={title} maxLength={140}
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
            <input id="idea-note" value={note} maxLength={300}
              onChange={(e) => setNote(e.target.value)} placeholder="Optional"
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-lg" />
            <button type="submit"
              className="mt-4 min-h-12 w-full rounded-full bg-[var(--accent)] text-lg font-black text-[var(--on-accent)]">
              Save idea
            </button>
          </form>

          {ideas.length === 0 && (
            <p className="mt-4 text-lg">No ideas saved yet. Add the first one above, buddy.</p>
          )}
          <div className="mt-4 space-y-3">
            {ideas.map((idea) => (
              <div key={idea.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <p className="text-lg font-bold">{idea.title}</p>
                <p className="text-sm font-bold text-[var(--accent)]">{idea.kind} · {idea.status}</p>
                {idea.note && <p className="mt-1 break-words text-base">{idea.note}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {STATUSES.filter((s) => s !== idea.status).map((s) => (
                    <button key={s} type="button" aria-label={`Mark ${idea.title} as ${s}`}
                      onClick={() => setIdeas((prev) => prev.map((i) => i.id === idea.id ? { ...i, status: s } : i))}
                      className="min-h-10 rounded-full bg-[var(--bg)] px-4 text-sm font-bold">
                      {s}
                    </button>
                  ))}
                  <button type="button" aria-label={`Delete idea ${idea.title}`}
                    onClick={() => setIdeas((prev) => prev.filter((i) => i.id !== idea.id))}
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

function PostCard({ post }: { post: Post; big?: boolean }) {
  return (
    <a href={post.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm">
      <div aria-hidden="true" className="flex aspect-[4/3] items-center justify-center bg-[var(--bg)] text-7xl">🧶</div>
      <div className="p-4">
        <p className="text-sm font-black uppercase tracking-wide text-[var(--accent)]">{post.mediaType}</p>
        <p className="mt-1 text-xl font-black leading-snug">{post.headline}</p>
        <p className="mt-2 text-lg leading-snug">{post.summary}</p>
        <p className="mt-3 text-sm text-[var(--dim)]">♥ {post.likes} · Source: {post.source}</p>
      </div>
    </a>
  );
}
