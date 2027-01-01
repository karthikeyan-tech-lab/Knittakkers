import { useEffect, useRef, useState, type ChangeEvent } from "react";

const DRAFT_KEY = "knit-takkars-studio-draft-v1";
const DEFAULT = {
  headline: "Your knit story starts here!",
  body: "Write a sweet, meaningful story from the world of knitting. Keep it clear, useful and easy to read.",
  source: "Source: Add your source",
  highlightWords: "",
  fontSize: 45,
  highlightColor: "#079B72",
  normalColor: "#10233C",
};
type Draft = typeof DEFAULT & { image: string };

// Manual phrase matching: only words/phrases entered by the user are highlighted.
function normalizeHighlightWord(word: string) {
  // Normalize punctuation at the edges while preserving numeric separators inside amounts.
  return word.toLowerCase()
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/[^\p{L}\p{N}%]+$/u, "");
}

function getSelectableTerms(text: string) {
  const terms: string[] = [];
  const add = (value: string) => {
    const cleaned = value.trim().replace(/^[^\p{L}\p{N}₹$€£]+|[^\p{L}\p{N}.,₹$€£%-]+$/gu, "");
    if (cleaned && !terms.some((item) => item.toLowerCase() === cleaned.toLowerCase())) terms.push(cleaned);
  };
  // Add currency/quantity phrases first so amounts remain selectable as one item.
  const amountMatches = text.match(/(?:₹|[$€£])?\s?\d[\d,]*(?:\.\d+)?\s+(?:crore|lakh|million|billion)/gi) || [];
  amountMatches.forEach(add);
  text.split(/\s+/).forEach((token) => {
    const cleaned = token.replace(/^[^\p{L}\p{N}₹$€£]+|[^\p{L}\p{N}.,₹$€£%-]+$/gu, "");
    if (cleaned) add(cleaned);
  });
  return terms.slice(0, 80);
}

function splitHighlightEntries(value: string) {
  return value.split(/[;\n]|,(?!\d)/).map((item) => item.trim()).filter(Boolean);
}

function getHighlightFlags(text: string, highlightWords: string) {
  const parts = text.split(/(\s+)/).filter(Boolean);
  const tokens = parts.map((part, index) => ({ part, index })).filter(({ part }) => !/^\s+$/.test(part));
  const normalized = tokens.map(({ part }) => normalizeHighlightWord(part));
  const phrases = highlightWords.split(/[;\n]|,(?!\d)/).map((phrase) =>
    phrase.trim().split(/\s+/).map(normalizeHighlightWord).filter(Boolean)
  ).filter((phrase) => phrase.length > 0);
  const flags = parts.map(() => false);

  for (let i = 0; i < normalized.length; i++) {
    for (const phrase of phrases) {
      if (phrase.every((word, offset) => normalized[i + offset] === word)) {
        for (let offset = 0; offset < phrase.length; offset++) {
          flags[tokens[i + offset].index] = true;
        }
      }
    }
  }
  return parts.map((part, index) => ({ text: part, highlight: flags[index] }));
}

function highlightedParts(text: string, highlightWords: string) {
  return getHighlightFlags(text, highlightWords);
}

function drawHighlightedText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = Infinity, align: "left" | "center" = "left", highlightWords = "", highlightColor = "#079B72", normalColor = "#10233C") {
  const words = text.replace(/\n/g, " ").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  const visible = lines.slice(0, maxLines);
  visible.forEach((lineText, index) => {
    const lineWidth = ctx.measureText(lineText).width;
    let cursorX = align === "center" ? x + (maxWidth - lineWidth) / 2 : x;
    const parts = getHighlightFlags(lineText, highlightWords).filter((part) => !/^\s+$/.test(part.text));
    parts.forEach((part, wordIndex) => {
      ctx.fillStyle = part.highlight ? highlightColor : normalColor;
      ctx.fillText(part.text, cursorX, y + index * lineHeight);
      cursorX += ctx.measureText(part.text).width;
      if (wordIndex < parts.length - 1) cursorX += ctx.measureText(" ").width;
    });
  });
  if (lines.length > maxLines && visible.length) {
    const last = visible[visible.length - 1];
    const lastWidth = ctx.measureText(last).width;
    const ellipsisX = align === "center" ? x + (maxWidth - lastWidth) / 2 + lastWidth : x + lastWidth;
    ctx.fillStyle = normalColor;
    ctx.fillText("…", Math.min(x + maxWidth - ctx.measureText("…").width, ellipsisX), y + (visible.length - 1) * lineHeight);
  }
  return y + visible.length * lineHeight;
}

function countWrappedLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.replace(/\n/g, " ").trim().split(/\s+/).filter(Boolean);
  let lines = 0;
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines++;
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines++;
  return Math.max(1, lines);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = Infinity) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let line = "";
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lines === maxLines - 1) {
        let last = line;
        while (last && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
        ctx.fillText(last + "…", x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      lines++;
      line = words[i];
      y += lineHeight;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y);
  return y + lineHeight;
}

export function KnitTakkarsStudio() {
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      return saved ? { ...DEFAULT, ...JSON.parse(saved) } : { ...DEFAULT, image: "" };
    } catch { return { ...DEFAULT, image: "" }; }
  });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const update = (key: keyof Draft, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage may be full */ }
  }, [draft]);

  function uploadImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setNotice("Please choose an image file."); return; }
    if (file.size > 8 * 1024 * 1024) { setNotice("Choose an image smaller than 8 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => { update("image", String(reader.result)); setNotice("Image added to your post."); };
    reader.readAsDataURL(file);
  }

  async function exportPng() {
    setBusy(true);
    setNotice("");
    try {
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.fillStyle = "#E8FFEF";
      ctx.fillRect(0, 0, 1080, 1350);
      const pad = 52;
      ctx.textBaseline = "middle";
      // Fixed Instagram layout: title 180 px, image 750 px, story/source 420 px.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 1080, 180);
      ctx.clip();
      ctx.font = `700 ${draft.fontSize}px Roboto, Arial`;
      const headlineLines = draft.headline.trim().split(/\s+/).length > 5 ? 2 : 1;
      const headlineLineHeight = 54;
      const headlineStartY = 90 - ((headlineLines - 1) * headlineLineHeight) / 2;
      drawHighlightedText(ctx, draft.headline.replace(/\n/g, " "), pad, headlineStartY, 976, headlineLineHeight, 2, "center", draft.highlightWords, draft.highlightColor, draft.normalColor);
      ctx.restore();

      const imageTop = 180;
      const imageHeight = 750;
      const imageX = 0;
      const imageWidth = 1080;
      if (draft.image) {
        const img = new Image();
        img.src = draft.image;
        await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("Could not load the selected image.")); });
        const scale = Math.max(imageWidth / img.width, imageHeight / img.height);
        const sw = imageWidth / scale, sh = imageHeight / scale;
        const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(imageX, imageTop, imageWidth, imageHeight, 28);
        ctx.clip();
        ctx.drawImage(img, sx, sy, sw, sh, imageX, imageTop, imageWidth, imageHeight);
        ctx.restore();
      } else {
        ctx.fillStyle = "#CDEEDB";
        ctx.beginPath(); ctx.roundRect(imageX, imageTop, imageWidth, imageHeight, 28); ctx.fill();
        ctx.fillStyle = "#079B72"; ctx.font = "700 42px Roboto, Arial"; ctx.textAlign = "center";
        ctx.fillText("Add your textile photo", 540, imageTop + 350);
        ctx.textAlign = "left";
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 930, 1080, 420);
      ctx.clip();
      ctx.textBaseline = "top";
      const bodyText = draft.body.replace(/\n/g, " ");
      // Fit the complete story into the content area instead of cutting off the final line.
      const bodyTop = 965;
      const bodyBottom = 1285;
      let bodyFontSize = draft.fontSize;
      let bodyLineHeight = 54;
      let bodyLines = 1;
      while (bodyFontSize >= 28) {
        ctx.font = `700 ${bodyFontSize}px Roboto, Arial`;
        bodyLineHeight = Math.round(bodyFontSize * 1.2);
        bodyLines = countWrappedLines(ctx, bodyText, 976);
        if (bodyLines * bodyLineHeight <= bodyBottom - bodyTop) break;
        bodyFontSize -= 1;
      }
      ctx.font = `700 ${bodyFontSize}px Roboto, Arial`;
      drawHighlightedText(ctx, bodyText, pad, bodyTop, 976, bodyLineHeight, bodyLines, "left", draft.highlightWords, draft.highlightColor, draft.normalColor);
      ctx.fillStyle = "#079B72";
      ctx.font = "400 23px Roboto, Arial";
      ctx.textBaseline = "bottom";
      wrapText(ctx, draft.source, pad, 1320, 976, 30, 1);
      ctx.textBaseline = "top";
      ctx.restore();
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("PNG export failed.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "knit-takkars-post.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setNotice("PNG exported at 1080 × 1350. Ready for Instagram!");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Export failed. Please try again.");
    } finally { setBusy(false); }
  }

  function clearDraft() {
    setDraft({ ...DEFAULT, image: "" });
    setNotice("Draft reset.");
  }

  return (
    <section id="studio" className="mt-16 scroll-mt-24 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase tracking-widest text-[var(--accent)]">Create · Edit · Export</p>
          <h2 className="mt-1 text-3xl font-black">Knit Takkars Studio 🧶</h2>
          <p className="mt-1 text-base text-[var(--dim)]">Our own Instagram post editor. Your draft stays in this browser.</p>
        </div>
        <span className="rounded-full bg-[var(--bg)] px-4 py-2 text-sm font-black">1080 × 1350</span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <div>
            <label htmlFor="studio-headline" className="text-sm font-black">Headline</label>
            <textarea id="studio-headline" rows={3} maxLength={120} value={draft.headline}
              onChange={(e) => update("headline", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-base font-bold" />
          </div>
          <div>
            <label htmlFor="studio-image" className="text-sm font-black">Main image</label>
            <input ref={fileRef} id="studio-image" type="file" accept="image/*" onChange={uploadImage}
              className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[var(--accent)] file:px-4 file:py-3 file:font-bold file:text-white" />
            <p className="mt-1 text-xs text-[var(--dim)]">JPG, PNG or WebP · Maximum 8 MB</p>
          </div>
          <div>
            <label htmlFor="studio-body" className="text-sm font-black">Story content</label>
            <textarea id="studio-body" rows={6} maxLength={900} value={draft.body}
              onChange={(e) => update("body", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-base leading-relaxed" />
          </div>
          <div>
            <p className="text-sm font-black">Select words to highlight</p>
            <p className="mt-1 text-xs text-[var(--dim)]">Tap any word or phrase. Selected items turn Deep Mint in the preview and PNG.</p>
            <div className="mt-2 grid max-h-56 grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 sm:grid-cols-3">
              {getSelectableTerms(draft.headline + " " + draft.body).map((term) => {
                const selected = splitHighlightEntries(draft.highlightWords).some((item) => normalizeHighlightWord(item) === normalizeHighlightWord(term));
                return <label key={term} className="flex min-w-0 items-center gap-2 text-sm">
                  <input type="checkbox" checked={selected}
                    onChange={(e) => {
                      const current = splitHighlightEntries(draft.highlightWords);
                      const next = e.target.checked
                        ? [...current, term]
                        : current.filter((item) => normalizeHighlightWord(item) !== normalizeHighlightWord(term));
                      update("highlightWords", next.join("; "));
                    }}
                    className="h-4 w-4 shrink-0 accent-[#079B72]" />
                  <span className="truncate">{term}</span>
                </label>;
              })}
            </div>
            <label htmlFor="studio-highlight-words" className="mt-3 block text-xs font-bold">Custom words / phrases (optional)</label>
            <input id="studio-highlight-words" value={draft.highlightWords}
              onChange={(e) => update("highlightWords", e.target.value)}
              placeholder="Type custom words or phrases"
              className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-base" />
          </div>
          <div>
            <label htmlFor="studio-font-size" className="text-sm font-black">Text size · {draft.fontSize}px</label>
            <input id="studio-font-size" type="range" min={36} max={60} step={1} value={draft.fontSize}
              onChange={(e) => update("fontSize", Number(e.target.value).toString())}
              className="mt-2 w-full accent-[#079B72]" />
            <p className="mt-1 text-xs text-[var(--dim)]">Increase or decrease headline and story text together.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-black">Highlight colour
              <input aria-label="Highlight text colour" type="color" value={draft.highlightColor}
                onChange={(e) => update("highlightColor", e.target.value)}
                className="mt-2 h-11 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1" />
              <span className="mt-1 block text-xs font-normal text-[var(--dim)]">{draft.highlightColor}</span>
            </label>
            <label className="text-sm font-black">Normal text colour
              <input aria-label="Normal text colour" type="color" value={draft.normalColor}
                onChange={(e) => update("normalColor", e.target.value)}
                className="mt-2 h-11 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1" />
              <span className="mt-1 block text-xs font-normal text-[var(--dim)]">{draft.normalColor}</span>
            </label>
          </div>
          <div>
            <label htmlFor="studio-source" className="text-sm font-black">Source credit</label>
            <input id="studio-source" maxLength={120} value={draft.source}
              onChange={(e) => update("source", e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3 text-base" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={exportPng}
              className="min-h-12 flex-1 rounded-full bg-[var(--accent)] px-5 font-black text-[var(--on-accent)] disabled:opacity-50">
              {busy ? "Exporting…" : "↓ Export PNG"}
            </button>
            <button type="button" onClick={clearDraft}
              className="min-h-12 rounded-full bg-[var(--bg)] px-5 font-bold">Reset</button>
          </div>
          {notice && <p role="status" className="text-sm font-bold text-[var(--accent)]">{notice}</p>}
        </div>

        <div>
          <p className="mb-2 text-sm font-black text-[var(--dim)]">LIVE POST PREVIEW</p>
          <div className="mx-auto grid aspect-[4/5] w-full max-w-[440px] grid-rows-[180fr_750fr_420fr] overflow-hidden rounded-xl border border-[var(--border)] bg-[#E8FFEF] text-[#10233C] shadow-sm">
            <div className="flex items-center justify-center overflow-hidden px-[4.8%] text-center">
              <h3 className="line-clamp-2 w-full text-center font-bold leading-tight text-[#10233C]">{highlightedParts(draft.headline || "Your headline", draft.highlightWords).map((part, i) => <span key={i} style={{ fontSize: `${draft.fontSize * 0.4}px`, color: part.highlight ? draft.highlightColor : draft.normalColor }}>{part.text}</span>)}</h3>
            </div>
            <div className="flex items-center justify-center overflow-hidden rounded-[14px] bg-[#CDEEDB]">
              {draft.image ? <img src={draft.image} alt="Selected post visual" className="h-full w-full object-cover" /> : <span className="font-bold text-[#079B72]">Your textile image goes here</span>}
            </div>
            <div className="flex min-h-0 flex-col overflow-hidden px-[4.8%] pt-[3%] pb-[3%]">
              <p className="whitespace-normal break-words font-bold leading-[1.15] text-[#10233C]" style={{ fontSize: `${draft.fontSize * 0.4}px` }}>{highlightedParts(draft.body.replace(/\n/g, " "), draft.highlightWords).map((part, i) => <span key={i} style={{ color: part.highlight ? draft.highlightColor : draft.normalColor }}>{part.text}</span>)}</p>
              <p className="mt-auto line-clamp-1 text-[10px] font-normal text-[#079B72]">{draft.source}</p>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-[var(--dim)]">Preview is scaled down. Export creates the full-size 4:5 image.</p>
        </div>
      </div>
    </section>
  );
}
