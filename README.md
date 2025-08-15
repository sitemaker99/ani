# Anime Showroom — Legal Trailers & Metadata

This is a simple static site that uses AniList's GraphQL API to search anime metadata and embed official trailers (YouTube) where available.

## How to run locally
1. Save the files and open `index.html` in a modern browser.
2. Or serve the folder with a static server, for example:
   - `python -m http.server` (Python 3) and open `http://localhost:8000`.
3. Search an anime title (e.g., "Attack on Titan") and click "Play Trailer" to watch official trailers via YouTube embed.

## Hosting
Push this folder to a GitHub repo and enable GitHub Pages (Settings → Pages → branch `main` / `docs` folder). No server code required.

## Notes & limitations
- This site only embeds trailers — not full episodes. To legally show full episodes, integrate official partner embeds or obtain licensing.
- AniList provides metadata and sometimes a trailer object (YouTube id). Not every title has a trailer.
- If you want additional streaming-provider links, consider using official partner APIs or linking to providers manually.

## APIs referenced
- AniList GraphQL API: https://graphql.anilist.co
- YouTube Embedded Player: https://developers.google.com/youtube/iframe_api_reference
