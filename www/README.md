# ZUZU WORLD

A Little World Full of Stories — an interactive title scene, not the full sandbox.

## Run

Use Node 20.19+ or 22.12+ and npm. Run `npm ci`, then `npm run dev -- --host` and open the URL Vite prints. On a phone on the same network, use the network URL in landscape. For production run `npx tsc --noEmit` and `npm run build`. Serve the entire `dist` directory over HTTP at the site root, including its local media files. Use `npm run preview` to preview a build.

## Explore

Tap a neighbor, kitten, café entrance or flower shop. The first gesture enables audio where permitted. The speaker mutes all sound; either volume slider also clears mute. Fullscreen is conditional on browser support. Escape dismisses a preview or settings. Settings are stored locally under `zuzu`; clearing site storage resets them.

## Structure

- `src/main.tsx` mounts the React shell. `App.tsx` owns modal navigation, audio and user preferences. `Icons.tsx` and `index.css` implement the game interface.
- `src/town.ts` runs the Canvas 2D scene independently of React renders. It uses 800×450 logical coordinates, feathered texture layers, moving actors with routes and reaction timers, and pointer conversion via canvas bounds. The returned cleanup function releases animation and input listeners.
- `art/` contains source artwork for the adapted logo and residents. `public/` contains local runtime artwork and original synthesized audio clips (Ogg Vorbis). Fontsource packages bundle Fredoka and Nunito locally.
- `ART_BIBLE.md` and `PROJECT_STATUS.md` document direction and scope.
