import { useEffect, useState, type FormEvent } from "react";
import { dashboard, type Idea, type Post } from "./data";
import { KnitTakkarsStudio } from "./KnitTakkarsStudio";

const KINDS = ["Trending news", "Human story", "Light comedy", "Wonder"] as const;
const STATUSES = ["Idea", "Draft ready", "Approved", "Posted"] as const;
const IDEAS_KEY = "knit-takkars-ideas";
const INSTAGRAM = "https://www.instagram.com/knit_takkars/";
const SITE = "https://knittakkers-theta.vercel.app/";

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
    setNotice("Idea saved in this browser. Send it to us on Instagram DM too, buddy.");
  }

  async function shareSite() {
    const shareData = {
      title: "Knit Takkars 🧶",
      text: "Knitted headlines with flavour — sweet, meaningful knit stories every day. Follow @knit_takkars!",
      url: SITE,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setNotice("Thanks for sharing Knit Takkars 💚");
      } else {
        await navigator.clipboard.writeText(SITE);
        setNotice("Website link copied. Share it with your textile friends 💚");
      }
    } catch {
      /* user closed the share sheet */
    }
  }

  const pct = Math.min(100, Math.round((data.followers / 100) * 100));
  const latestPosts = data.posts.slice(0, 4);
  const totalLikes = data.posts.reduce((s, p) => s + p.likes, 0);
  const best = data.posts.reduce<Post | undefined>((b, p) => (!b || p.likes > b.likes ? p : b), undefined);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2 text-lg font-black">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffe45e] text-2xl">🧶</span>
            Knit Takkars
          </a>
          <nav className="hidden items-center gap-5 text-base font-bold sm:flex" aria-label="Sections">
            <a href="#studio" className="hover:text-[var(--accent)]">Studio</a>
            <a href="#why" className="hover:text-[var(--accent)]">Why follow</a>
            <a href="#latest" className="hover:text-[var(--accent)]">Latest</a>
            <a href="/sources.html" className="hover:text-[var(--accent)]">Full details</a>
            <a href="#journey" className="hover:text-[var(--accent)]">Our journey</a>
            <a href="#collaborate" className="hover:text-[var(--accent)]">Collaborate</a>
          </nav>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer"
            className="flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-base font-black text-[var(--on-accent)]">
            Follow us
          </a>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-5xl px-4 pb-16">
        {/* Hero */}
        <section className="pt-10 text-center sm:pt-14">
          <div aria-hidden="true" className="mx-auto flex h-28 w-28 items-center justify-center rounded-[2rem] bg-[#ffe45e] text-7xl shadow-lg">🧶</div>
          <p className="mt-6 text-base font-black uppercase tracking-widest text-[var(--accent)]">Daily knit update · Tiruppur to the world</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
            Knitted headlines<br />with <span className="text-[var(--accent)]">flavour</span> 💚
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-xl font-medium leading-relaxed">
            Sweet, meaningful stories from the knitted-fabric world — trending news,
            human stories and a little factory-life smile. Simple English. Every day.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer"
              className="flex min-h-14 items-center rounded-full bg-[var(--accent)] px-8 text-lg font-black text-[var(--on-accent)] shadow-lg">
              📸 Follow @knit_takkars
            </a>
            <button type="button" onClick={shareSite}
              className="flex min-h-14 items-center rounded-full bg-[var(--surface)] px-8 text-lg font-black shadow">
              ↗ Share this page
            </button>
          </div>
          {notice && <p role="status" className="mt-4 text-base font-bold text-[var(--accent)]">{notice}</p>}

          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 text-center">
            {[
              { n: data.followers, label: "followers" },
              { n: data.postCount, label: "posts" },
              { n: totalLikes, label: "likes" },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl bg-[var(--surface)] px-2 py-5 shadow-sm">
                <p className="text-4xl font-black">{s.n}</p>
                <p className="text-sm font-bold text-[var(--dim)]">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Snapshot checked {new Date(data.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })} IST
          </p>
        </section>

        <KnitTakkarsStudio />

        {/* Why follow */}
        <section id="why" className="mt-16 scroll-mt-24">
          <h2 className="text-center text-3xl font-black">Why follow Knit Takkars?</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--dim)]">
            One post a day that makes you smile, learn, wonder or feel good.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: "📰", title: "Trending knit news", text: "Current news from Tiruppur and the knit world — double-checked, with source, always." },
              { icon: "❤️", title: "Human stories", text: "Workers, owners and dreamers. Small people, big journeys, told with heart." },
              { icon: "😄", title: "Light factory comedy", text: "Yarn tangles, machine moods and Monday feelings every textile person knows." },
              { icon: "✨", title: "Wonder moments", text: "One loop to a full garment. Machines and ideas that make you say wow." },
            ].map((c) => (
              <div key={c.title} className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
                <p aria-hidden="true" className="text-4xl">{c.icon}</p>
                <h3 className="mt-3 text-xl font-black">{c.title}</h3>
                <p className="mt-2 text-base leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Latest posts */}
        <section id="latest" className="mt-16 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-black">Latest from our page</h2>
              <p className="mt-1 text-lg text-[var(--dim)]">Tap any post to read it on Instagram.</p>
            </div>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="text-lg font-black text-[var(--accent)] underline">
              See all posts →
            </a>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {latestPosts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
          {best && (
            <p className="mt-6 text-center text-lg font-medium">
              ⭐ Most loved so far: <span className="font-black text-[var(--accent)]">{best.headline}</span> — {best.likes} likes.
            </p>
          )}
        </section>

        {/* Full details / source links */}
        <section id="sources" className="mt-16 scroll-mt-24">
          <h2 className="text-3xl font-black">Full details 🧶</h2>
          <p className="mt-1 text-lg text-[var(--dim)]">Read the full source for our posts. Simple, direct, no searching.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
              <h3 className="text-xl font-black">Aqua Splash: 2027 colour!</h3>
              <p className="mt-2 text-base leading-relaxed">Pantone chose Aqua Splash (14-4812) for 2027.</p>
              <a href="https://www.pantone.com/hk/en-hk/articles/press-releases/pantone-announces-color-of-the-year-2027-aqua-splash" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-[var(--accent)] px-5 py-3 text-base font-black text-[var(--on-accent)]">Read Pantone source →</a>
              <p className="mt-3 text-sm text-[var(--dim)]">Source: Pantone, 1 Dec 2026</p>
            </div>
            <div className="rounded-3xl bg-[var(--surface)] p-6 shadow-sm">
              <h3 className="text-xl font-black">Knitting just got smarter!</h3>
              <p className="mt-2 text-base leading-relaxed">Tiny RFID chips inside yarn. Smart fabric senses movement, works after 20 washes.</p>
              <a href="https://www.lboro.ac.uk/news-events/news/2026/december/knitted-smart-fabrics/" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-full bg-[var(--accent)] px-5 py-3 text-base font-black text-[var(--on-accent)]">Read research details →</a>
              <p className="mt-3 text-sm text-[var(--dim)]">Source: Loughborough University, Dec 2026 · Paper in npj Flexible Electronics</p>
            </div>
          </div>
          <p className="mt-4 text-center text-lg font-bold">
            <a href="/sources.html" className="text-[var(--accent)] underline">Open the Full details page →</a>
          </p>
        </section>

        {/* Journey to 100 */}
        <section id="journey" className="mt-16 scroll-mt-24 rounded-[2rem] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          <h2 className="text-3xl font-black">Our journey to 100 💚</h2>
          <p className="mt-3 text-lg leading-relaxed">
            We started on <strong>26 December 2026</strong> with one simple promise: content only,
            sweet and meaningful, every single day. Our first target is <strong>100 followers</strong>.
            Then we open the <strong>Knit Takkars Family</strong> broadcast channel for our first supporters.
          </p>
          <div className="mt-6 flex items-end justify-between gap-3">
            <p className="text-6xl font-black leading-none">{data.followers}<span className="text-2xl text-[var(--dim)]"> / 100</span></p>
            <p className="text-right text-lg font-black text-[var(--accent)]">{100 - data.followers} more to go</p>
          </div>
          <div className="mt-4 h-5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar"
            aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to 100 followers">
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-4 text-lg font-medium">Be one of our first 100. Early family members are remembered forever. 🧶</p>
          <a href={INSTAGRAM} target="_blank" rel="noreferrer"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-7 text-lg font-black text-[var(--on-accent)]">
            Join the family
          </a>
        </section>

        {/* Our promise */}
        <section className="mt-16">
          <h2 className="text-center text-3xl font-black">Our promise, every post</h2>
          <div className="mx-auto mt-8 grid max-w-3xl gap-3">
            {[
              "💚 Simple English, big clear letters — easy to read on any phone.",
              "📰 Current and trending news first. Human stories that touch the heart.",
              "🔍 Every news claim double-checked. Source at the bottom, always.",
              "🚫 No brand name, no decoration, no boring catalogue. Content only.",
              "😊 Every post must make someone smile, learn, wonder or feel good.",
            ].map((line) => (
              <p key={line} className="rounded-3xl bg-[var(--surface)] px-6 py-4 text-lg font-medium shadow-sm">{line}</p>
            ))}
          </div>
          <div className="mx-auto mt-8 max-w-3xl space-y-2" aria-label="Content mix">
            {[
              { label: "Sweet knit news", pct: 40 },
              { label: "Light factory comedy", pct: 25 },
              { label: "Wonder / transformation", pct: 20 },
              { label: "Meaningful / motivational", pct: 15 },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-3">
                <span className="w-48 shrink-0 text-base font-bold">{m.label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full bg-[var(--accent)]" style={{ width: `${m.pct}%` }} />
                </div>
                <span className="w-10 text-right text-base font-black">{m.pct}%</span>
              </div>
            ))}
          </div>
        </section>

        {/* All posts */}
        <section className="mt-16">
          <h2 className="text-3xl font-black">All our posts</h2>
          <div className="mt-6 space-y-3">
            {data.posts.map((p) => (
              <a key={p.id} href={p.url} target="_blank" rel="noreferrer"
                className="block rounded-3xl bg-[var(--surface)] p-5 shadow-sm">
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

        {/* Collaborate + story idea */}
        <section id="collaborate" className="mt-16 scroll-mt-24 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-[var(--text)] p-7 text-[var(--bg)] shadow-sm">
            <h2 className="text-3xl font-black">Collaborate with us 🤝</h2>
            <p className="mt-3 text-lg leading-relaxed">
              Are you a knit unit, yarn brand, machine maker or textile creator?
              We tell sweet, honest stories that textile people actually share.
            </p>
            <ul className="mt-4 space-y-2 text-lg font-medium">
              <li>🧶 Factory and brand story posts</li>
              <li>🎬 Reels from your unit floor</li>
              <li>📣 New product and expo updates</li>
            </ul>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#ffe45e] px-7 text-lg font-black text-[#10233C]">
              DM us on Instagram
            </a>
            <p className="mt-3 text-base opacity-80">Message “COLLAB” and we will reply with simple next steps.</p>
          </div>

          <div className="rounded-[2rem] bg-[var(--surface)] p-7 shadow-sm">
            <h2 className="text-3xl font-black">Send a story idea 💡</h2>
            <p className="mt-2 text-lg text-[var(--dim)]">
              Know a trending knit news or a touching human story? Note it here, then DM us on Instagram.
            </p>
            <form onSubmit={submit} className="mt-5">
              <label htmlFor="idea-title" className="text-base font-bold">Your idea</label>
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
            <div className="mt-4 space-y-3">
              {ideas.map((idea) => (
                <div key={idea.id} className="rounded-3xl bg-[var(--bg)] p-4">
                  <p className="text-lg font-bold">{idea.title}</p>
                  <p className="text-sm font-bold text-[var(--accent)]">{idea.kind} · {idea.status}</p>
                  {idea.note && <p className="mt-1 break-words text-base">{idea.note}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STATUSES.filter((s) => s !== idea.status).map((s) => (
                      <button key={s} type="button" aria-label={`Mark ${idea.title} as ${s}`}
                        onClick={() => setIdeas((prev) => prev.map((i) => i.id === idea.id ? { ...i, status: s } : i))}
                        className="min-h-10 rounded-full bg-[var(--surface)] px-4 text-sm font-bold">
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
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-16">
          <h2 className="text-center text-3xl font-black">Quick questions</h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {[
              { q: "What is Knit Takkars?", a: "A daily Instagram series about knitted fabric — trending news, human stories, light comedy and wonder moments, in simple English with sources." },
              { q: "When do you post?", a: "One post every day, planned around 7 pm IST. Current and trending news first." },
              { q: "Who makes it?", a: "Karthi, who works in fabric sourcing, with Muse. Our little textile media company, started 26 December 2026." },
              { q: "Can my unit or brand be featured?", a: "Yes. DM “COLLAB” on Instagram and tell us your story. Honest, sweet stories only — content matters most." },
            ].map((f) => (
              <details key={f.q} className="rounded-3xl bg-[var(--surface)] px-6 py-4 shadow-sm">
                <summary className="cursor-pointer text-lg font-black">{f.q}</summary>
                <p className="mt-2 text-base leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-16 rounded-[2rem] bg-[var(--accent)] p-8 text-center text-[var(--on-accent)] shadow-lg">
          <p aria-hidden="true" className="text-6xl">🧶</p>
          <h2 className="mt-4 text-3xl font-black sm:text-4xl">Small loops. Big dreams.</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg font-medium">
            Join us before 100 followers and grow with Knit Takkars from day one.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer"
              className="flex min-h-14 items-center rounded-full bg-[#ffe45e] px-8 text-lg font-black text-[#10233C]">
              Follow @knit_takkars
            </a>
            <button type="button" onClick={shareSite}
              className="flex min-h-14 items-center rounded-full bg-[var(--surface)] px-8 text-lg font-black text-[var(--text)]">
              Share with a friend
            </button>
          </div>
        </section>

        <footer className="mt-12 text-center text-base text-[var(--dim)]">
          <p className="font-bold text-[var(--text)]">Knit Takkars 🧶 — Karthi with Muse</p>
          <p className="mt-1">Started 26 Dec 2026 · Daily knit update · Simple English, sweet stories</p>
          <p className="mt-3">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="font-bold text-[var(--accent)] underline">Instagram</a>
            {" · "}
            <a href="https://github.com/karthikeyan-tech-lab/Knittakkers" target="_blank" rel="noreferrer" className="font-bold text-[var(--accent)] underline">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <a href={post.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-3xl bg-[var(--surface)] shadow-sm transition hover:-translate-y-0.5">
      <div aria-hidden="true" className="flex aspect-[4/3] items-center justify-center bg-[var(--bg)] text-7xl">🧶</div>
      <div className="p-5">
        <p className="text-sm font-black uppercase tracking-wide text-[var(--accent)]">{post.mediaType} · {fmtDate(post.postedOn)}</p>
        <p className="mt-1 text-xl font-black leading-snug">{post.headline}</p>
        <p className="mt-2 text-lg leading-snug">{post.summary}</p>
        <p className="mt-3 text-sm text-[var(--dim)]">♥ {post.likes} · Source: {post.source}</p>
      </div>
    </a>
  );
}
