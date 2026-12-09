# BryTech reel (30 s, 9:16)

A Shorts/Reels video drawn in code: a clinic owner at 23:47 buried in messages, no-shows, five disconnected
tools and the money it costs, then one BryTech system (website, booking, CRM, bots, portal, finance) that
answers, reminds and keeps every client in one place, and an end card with brytech.pro.

- `reel.html` is the whole video. `window.render(t)` paints the frame at `t` seconds; `?lang=en|ru|he`.
  Text for each language is in the `L` object at the top of the script.
- `render.mjs` serves the repo (for the site's fonts), steps headless Chrome through 900 frames and pipes
  them to ffmpeg (1080x1920, 30 fps, H.264, yuv420p, faststart). It is not part of the site build.

```bash
# once, in any folder outside the repo:
npm i puppeteer-core ffmpeg-static
# then from the repo root:
REEL_TOOLS=<that folder> node marketing/reel/render.mjs --lang en --out BryTech-Reel-30s-EN.mp4
REEL_TOOLS=<that folder> node marketing/reel/render.mjs --lang he --stills 2,13.5,28 --out stills/
```

A full render takes about 15 minutes on the studio laptop. The video is silent on purpose: add a trending
sound inside Instagram or YouTube when posting, which also helps reach. Every word is on screen, so it works
muted.
