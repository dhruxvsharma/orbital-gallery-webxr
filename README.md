# Orbital Gallery V2.6

A browser-first, WebXR-ready 3D space museum built with Three.js and ten supplied celestial-object models.

## Run locally

Run npm install followed by npm run dev, then open the URL printed by Vite.

For a production check, run npm run build followed by npm run preview.

## Experience modes

- **Guided Tour** — narrated Rocky Worlds and Giant Worlds routes in a dedicated three-zone theatre: voice controls, one centred interactive world, a narrow facts rail, discovery hotspots, pull/reset controls, and short knowledge pulses.
- **Solar System Explorer** — a collision-safe heliocentric model suspended in a dedicated deep-space environment, with composable orbit, label, moon, and Earth-distance layers, contextual discoveries, detailed world dossiers, spatial comparison, and interactive solar/lunar eclipse laboratories.
- **Challenge Run** — five-question sessions with three difficulties, three lineups, optional timing, streaks, scoring, direct planet answers, and a compact right-side selected-world rail.

Mission Control, settings, onboarding, results, achievements, and Planet Passport progress are included. Progress is stored locally in the browser.

## Objects

Sun, Mercury, Venus, Earth, Moon, Mars, Jupiter, Saturn, Uranus, and Neptune. The telescope remains an environmental exhibit.

## Controls

- Hover or point: reveal an object label.
- Click/tap: select an object or answer.
- Drag an object: rotate it after a 12-pixel movement threshold.
- Double-click/double-tap: inspect an object.
- Guided Tour planet or Quick Fact control: open a compact fact without obscuring the world.
- Drag empty space: orbit the museum camera.
- Explorer layers: combine orbit paths, planet labels, major moons, and distances; hover a world while Distances is enabled to measure its simulated separation from Earth.
- Earth phenomena: launch Solar Eclipse or Lunar Eclipse from the Explorer overview or Earth dossier, then play, pause, replay, scrub the timeline, select 0.5×/1×/2×/4× speed, and switch science-impact channels.
- Escape: close inspection or open Pause.
- All gestures have visible button alternatives.

## Audio

- Menu and experience ambience crossfade.
- Guided Tour uses the supplied narration clips in public/audio/tour/.
- Selection, grab, correct, and incorrect actions use dedicated sound effects.
- Browser autoplay rules require the visitor’s first interaction before playback.

## WebXR

The Enter VR action opens a capability-aware preflight screen. A supported Meta Quest browser can then explicitly request an `immersive-vr` session using a stationary `local` reference space with optional hand tracking, bounded-floor, and DOM overlay features. Controller and hand-pinch select events call the same object-selection commands used by browser input; controller squeeze advances the active tour or returns from a focused Explorer world.

For Meta Quest, deploy the production build over HTTPS, open the hosted URL in Meta Quest Browser, choose Enter VR, review the stationary controls, and choose Launch in VR. Desktop browsers without an immersive runtime keep the complete browser experience and show setup guidance rather than a disabled control.

The integration is implemented but still requires physical Meta Quest testing for stereo comfort, controller ray alignment, hand-pinch comfort, frame rate, browser permission prompts, and DOM-overlay support.

## Eclipse laboratories

Solar Eclipse stages the Moon between the Sun and Earth, visualizes umbra and penumbra, and explains the path of totality, localized light/temperature changes, upper-atmosphere response, and possible radio/navigation effects. Lunar Eclipse moves the Moon through Earth's penumbra and umbra, showing red-orange totality, rapid surface cooling, and the observations scientists can make from that temperature response.

Both are compressed educational models rather than date, location, or visibility predictors. The solar experience includes a viewing-safety reminder; the lunar experience is safe to view directly. The scientific content is based on NASA eclipse geometry, lunar-eclipse, upper-atmosphere, and lunar-thermal research.

## Vercel

The Vite production output is generated in dist/ and can be deployed to Vercel without a custom server. HTTPS is required for immersive WebXR outside localhost.

## Content

The question bank, tour routes, object metadata, Lab missions, and achievements are in src/data.js.

The Explorer galaxy layer uses the supplied `public/models/need-some-space.glb` point cloud over a procedural deep-space sky. The combined high-resolution solar-system rig was intentionally not used because separate world models preserve direct selection, scaling, and collision control.
