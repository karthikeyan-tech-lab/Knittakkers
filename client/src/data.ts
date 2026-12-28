export type Post = {
  id: number;
  headline: string;
  summary: string;
  source: string;
  likes: number;
  comments: number;
  mediaType: string;
  url: string;
  postedOn: string;
};

export type Idea = {
  id: number;
  title: string;
  kind: string;
  note: string;
  status: string;
};

// Snapshot read from @knit_takkars on 28 Dec 2026. The Muse Space keeps
// the live, refreshable copy; this standalone site shows the same snapshot
// and stores draft ideas in the visitor's browser.
export const dashboard = {
  username: "knit_takkars",
  followers: 25,
  following: 24,
  postCount: 10,
  bio: "Knit Takkars\nKnitted headlines with flavour\nDaily knit update | Karthi / Santhosh",
  checkedAt: "2026-12-28T16:25:54.072Z",
  posts: [
    { id: 23, headline: "Made in Tiruppur. Brand also Tiruppur soon?", summary: "For years, Tiruppur made T-shirts for other brands. New trade deals with America and Canada may help our makers sell their own brands worldwide.", source: "ANI, 15 Dec 2026", likes: 2, comments: 0, mediaType: "Trending news", url: "https://www.instagram.com/p/DhfsTuZDjAV/", postedOn: "2026-12-28" },
    { id: 24, headline: "Knitting just got smarter!", summary: "Researchers made special yarn with tiny chips inside. Knitted into smart T-shirts, it can sense body movement and send signals without wires — even after 20 washes.", source: "Loughborough University, 16 Dec 2026", likes: 2, comments: 0, mediaType: "Wonder", url: "https://www.instagram.com/p/DhegBaUj9XP/", postedOn: "2026-12-28" },
    { id: 15, headline: "He left school. Now he helps thousands learn!", summary: "K. P. Ramasamy left school early and started very small. Today his KPR Mill gives jobs and learning chances to many women.", source: "Moneycontrol", likes: 2, comments: 0, mediaType: "Carousel", url: "https://www.instagram.com/p/DhdPQOcD-B4/", postedOn: "2026-12-27" },
    { id: 16, headline: "Good news for Tiruppur knit!", summary: "Tiruppur knit exports to America and Europe may grow well in the next three years. New trade deals may bring more orders and more work.", source: "The Hindu BusinessLine, 25 Dec 2026", likes: 3, comments: 0, mediaType: "Trending news", url: "https://www.instagram.com/p/DhdNNJpj87s/", postedOn: "2026-12-27" },
    { id: 17, headline: "One man. One machine. One city changed!", summary: "Gulam Kadar started a knitting unit in Tiruppur long ago. His early step helped the city grow into a world knitwear centre.", source: "UNIDO · Tiruppur Exporters' Association", likes: 3, comments: 0, mediaType: "Sunday Special", url: "https://www.instagram.com/p/DhcRaCzDPWn/", postedOn: "2026-12-27" },
    { id: 18, headline: "A whole garment, knitted in one go!", summary: "New machines can knit a full garment without seams or separate sewing. This can make knitwear making simpler and smarter.", source: "TexData International | India ITME 2026", likes: 5, comments: 0, mediaType: "Wonder", url: "https://www.instagram.com/p/Dhb4yVkjuF3/", postedOn: "2026-12-27" },
    { id: 19, headline: "Tiruppur Knit Hits ₹46,000 Crore Record!", summary: "Tiruppur had its best knitwear export year ever. This one cluster sends most of India's knitwear exports to many countries.", source: "Blitz India Media, The Hindu BusinessLine", likes: 6, comments: 0, mediaType: "Trending news", url: "https://www.instagram.com/p/Dhamb4uj-rU/", postedOn: "2026-12-26" },
    { id: 20, headline: "Herringbone Knit is Back in Trend!", summary: "The wide zigzag herringbone look is trending again. A small texture change can give a simple garment a premium feel.", source: "newnarwhal.com", likes: 6, comments: 0, mediaType: "First post", url: "https://www.instagram.com/p/DhZ2Hjkk__i/", postedOn: "2026-12-26" },
    { id: 21, headline: "Knit Loop Studio herringbone knit design in colour", summary: "A short reel showing a colourful herringbone knit design. It was made with Knit Loop Studio.", source: "Instagram", likes: 9, comments: 0, mediaType: "Reel", url: "https://www.instagram.com/reel/DhZnQoFufct/", postedOn: "2026-12-26" },
    { id: 22, headline: "Where imagination begins, every thread finds its way.", summary: "A dreamy knit landscape post about imagination and thread. It marks the start of the Knit Takkars journey.", source: "Instagram", likes: 6, comments: 0, mediaType: "Image", url: "https://www.instagram.com/p/DhZeGwvj8B8/", postedOn: "2026-12-26" },
  ] satisfies Post[],
};
