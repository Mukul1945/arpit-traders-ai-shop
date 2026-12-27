# Shorts and Reels

The existing Arpit Traders promotional clips are currently draft entries in `data.ts`. No videos have been uploaded to GitHub or cloud storage. Draft posters use existing site images and are illustrative, not extracted video frames.

## Test locally

1. Run `npm ci` and `npm run dev`.
2. Visit `/shorts` and scroll to **Local video preview (development only)**.
3. Choose a video file on your device. Playback uses a temporary browser object URL; the file is not uploaded. This form is excluded from production builds.

## Future publication (after owner approval)

Upload only approved media to the chosen CDN using authenticated administration, then supply a public video delivery URL, matching poster, upload date and optional caption track URL. Change the registry entry to `status: "published"` with its `src` and `uploadDate`. Published entries automatically have individual `/shorts/<slug>` watch pages, related product links and appear in the homepage and video gallery. Draft watch URLs return 404. The server sitemap includes only published video URLs; keep the static public sitemap in sync until the planned SEO consolidation. Do not store API keys or large media in source code.
