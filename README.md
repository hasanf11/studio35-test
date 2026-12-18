# Studio 35 · website v2

The new site for Studio 35 (Dayana Hamad, architecture and interiors, UAE and Lebanon). It is built from scratch with React 19, TypeScript, Vite, Tailwind CSS 4, GSAP ScrollTrigger, Lenis smooth scroll, three.js and the cobe globe, plus a few React Bits components.

The first version of the site is still on the `main` branch. This branch, `v2-react`, holds the new site.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
npm run preview  # serves dist/
```

## Pages

Home, Projects (with a category filter), a page for each project, Studio (bio, career timeline, globe), Services and process, Archive, Press and awards, Contact (sends a WhatsApp message), and 404. The site has English and Arabic (right to left) and dark and light themes.

## Signature features

- Loading screen that draws the 35 logo and the signature while the first images load
- Hero with a slow crossfade between Dayana's day and dusk renders
- **From plan to place**: an 899-frame, scroll-scrubbed film of Rashidiya Villa, rendered in Blender at 1080p from her own SketchUp model (geometry, materials and her saved Enscape scene cameras), with colours matched to her renders.
  - The villa rises out of the site plan as a white model, takes on her materials and lands exactly on the camera of her aerial render V11.
  - It then walks in from the street, through the sliding gate and past her scene 6 spot, and lands exactly on her pool court render V5.
  - At both landings her real render cross-fades in place.
  - Frames are decoded off the main thread around the scroll position and the two nearest frames are blended, so scrubbing stays smooth.
  - Code: `src/components/VillaFilm.tsx`. Frames: `public/seq/villa/1440`, `/1024` and the phone crop `/p`. Pipeline: `blender/villa-from-sketchup/README.md`.
- **Plan to render**: pick a room on the plan and the plan opens into that room's render
- Day and night switch on every paired view
- Before and after slider (line drawing against the render)
- Globe of the countries she has worked in, with arcs from Dubai and Beirut and a flat map mode
- Figures, square metres, the career timeline, the archive, services, process and press
- 360 tour viewer. It turns on once `public/img/pano/court-4096.webp` exists and is listed in the manifest
- WhatsApp button and Instagram strip

## Still to come from Dayana

Values marked **Sample** on the site are placeholders until she confirms them.

| What | Where to change it |
|---|---|
| WhatsApp number, Instagram link, email | `src/site.ts` |
| Project city, year, built area, plot, status | `src/data/projects.ts` |
| Countries and project counts for the globe | `src/data/content.ts` (`COUNTRIES`) |
| Years and figures, career timeline, press and awards | `src/data/content.ts` |
| 360 panorama exported from Enscape (equirectangular, 2:1) | `public/img/pano/` |
| SketchUp model exported as GLB or DAE | for the 3D scene |
| Hero video, if she wants one | `src/components/Hero.tsx` |

Set `showSampleTags: false` in `src/site.ts` once every value is real.

## Adding images

The renders are stored as WebP at 640, 1280, 1920 and 2560 px wide, with a tiny blurred preview, in `public/img/<group>/<name>-<width>.webp`. They are listed in `src/data/manifest.json`. A picture that is not in the manifest is left out of the site automatically.

## Hosting

This is a static site, so any static host works (Netlify, Cloudflare Pages, Vercel). `public/_redirects` and `vercel.json` send every route to `index.html`, so links to inner pages work. Keep the domain where it is registered and point its DNS records at the host.
