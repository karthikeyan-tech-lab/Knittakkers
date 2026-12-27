# Data Plan

## Context provenance
- `Want Knit Takkars space? Yes absolutely` (verbatim request, accepting assistant proposal: 'Knit Takkars dashboard: followers, posts, daily draft list')
- `Super buddy. Need simple english. And improve letter size . Content looks like prominent` + `Upside so big reduce pls . We have to post current and trending news` (parent conversation; latest corrections supersede: simple English, headline standard size, content big/prominent, current trending news first, human stories)
- Topic file ~/memory/topics/knit-takkars.md: fixed mint #E8FFEF / navy #10233C / highlight #079B72, Roboto, headline + one continuous 3-4 line paragraph + source, no brand/ticks/decorations, daily ~7pm IST draft, Karthi approves before posting, no auto follow-back, first 100 followers target before broadcast channel, content mix 40/25/20/15.
- Parent conversation 2026-12-27: Sunday Special, trending Tiruppur post, KPR human-story carousel posted; followers then 16.

## Tested sources
### Instagram connector (user's own @knit_takkars)
**Used by**: seed snapshot + refreshSnapshot (agent task re-reads and saves via saveSnapshot)
**Test command**: `/opt/hatch/bin/instagram-cli accounts` then `profile --account-id <own id>` then `posts --account-id <own id> --count 20`
**Sample output**: username knit_takkars, follower_count 16, following_count 24, post_count 8, bio 'Daily knit update | Karthi / Santhosh'; newest posts: KPR Ramasamy carousel (1 like), Tiruppur exports trending (1), Gulam Kadar Sunday Special (3), whole-garment (5), Tiruppur ₹46,000 crore record (6), Herringbone trend — with real instagram.com/p/ URLs.
**Processing**: store extracted facts only (headline first line, likes, comments, date, type, URL); never store raw captions verbatim in bulk, FBIDs, or signed CDN thumbnail URLs (they expire). Post images: use Karthi's own local files copied into client assets (logo webp, kpr-slide1.jpg, trending jpg) where they match; other posts render clean imageless rows.

## Long-term data behavior
- **Refresh policy**: daily scheduled refresh action spawns agent task to re-read Instagram profile+posts and save via saveSnapshot; manual Refresh button same path. Failed refresh keeps stored snapshot.
- **Growth**: posts list replaced by latest ~20 on refresh; draft ideas are user-entered rows Karthi adds/edits/deletes.
- **Ordering**: posts newest first; ideas by status then newest.
- **Time semantics**: snapshot time shown viewer-local; post dates as dates only.

## Rejected approaches
- **Tried**: rendering Instagram CDN thumbnails
  **Why rejected**: signed expiring URLs 401 from published artifact; own local files + imageless rows instead.
