# Orbital Gallery V2 planning draft

Status: V2.6 is implemented and verified locally. Solar System Explorer now includes research-backed Solar Eclipse and Lunar Eclipse laboratories with focused 3D alignment scenes, timeline and speed controls, phase progression, impact channels, and responsive scene-first layouts. The V2.5 Mission Control, Guided Tour, Challenge, and WebXR flows remain intact. Physical Meta Quest verification remains hardware-pending.

Summary: Evolve the browser-first museum into a replayable experience with a post-loader main menu, clearly differentiated modes, shared progress/session state, and a presentation-safe route into every activity. Keep V2 narrow enough to polish for assessment while preserving the existing browser controls and future Meta Quest/WebXR boundary.

Context: V1 loads directly into one five-question tour. `src/main.js` currently coordinates the scene, `QuizMachine`, and `MuseumUI`; `src/quiz.js` owns only the phases `intro`, `question`, `incorrect`, `correct`, and `complete`; `src/data.js` owns four planets and an eight-question bank; `src/scene.js` owns scene selection, focus, inspection, and rendering; `src/ui.js` maps quiz phases directly to one central panel. The loader is removed after asset loading, so there is currently no persistent application-level navigation or mode selection. WebXR has not yet been implemented.

System Impact: V2 needs an application-level state above the existing quiz state. The application state should own `loading -> menu -> onboarding -> playing -> results -> menu`, while each selected mode owns its own internal session state. The 3D scene remains shared, and browser pointer/touch/keyboard plus future WebXR inputs must continue to call the same commands.

Approach: Treat the menu as a mission-control hub, not a decorative splash screen. Ship three differentiated modes—Guided Tour, Planet Lab, and Challenge Run—plus Settings/How to Play. Expand the content roster from four to all eight solar-system planets while keeping individual activities deliberately bounded. Planet Lab will combine free exploration with optional comparison missions. Add a compact results/passport layer and contextual first-run gesture onboarding. Defer multiplayer, accounts, and Observatory Mode until a later release.

V2 content boundaries:

- The shared object catalogue contains the Sun, Mercury, Venus, Earth, the Moon, Mars, Jupiter, Saturn, Uranus, and Neptune. Object metadata must distinguish stars, planets, and natural satellites.
- Guided Tour offers two concise themed routes: Rocky Worlds (Mercury, Venus, Earth, Mars) and Giant Worlds (Jupiter, Saturn, Uranus, Neptune).
- Guided Tour uses the Sun as the opening scale-and-energy reference and the Moon as a focused Earth-system comparison without turning either object into a planet.
- Planet Lab exposes all ten celestial objects for free inspection and optional scientific tasks. Like-for-like comparison is available for all planets; cross-type comparisons involving the Sun or Moon are labeled clearly.
- Challenge Run draws a balanced four-planet lineup per session. Lineups may be Rocky Worlds, Giant Worlds, or a mixed set; repeat sessions rotate the lineup and question selection.
- Sun and Moon questions appear as bonus astronomy questions and do not replace the four-planet lineup.
- Challenge Run uses difficulty-tagged questions, scoring, accuracy, streaks, and an optional timer.
- Planet Passport records local discoveries, mode completions, best scores, and unlocked facts.
- WebXR is part of V2, but browser behavior is implemented and verified first; Quest-specific hand/controller testing follows when hardware is available.
- Observatory Mode and telescope-driven sky discovery are explicitly reserved for V3 or V4.

Candidate V2 changes:

- `index.html` — persistent menu, mode cards, onboarding, settings, pause, and results shells.
- `src/app.js` — new authoritative application state and mode/session lifecycle.
- `src/main.js` — composition root that boots assets once, then routes menu and modes without rebuilding the scene.
- `src/modes.js` — mode definitions, rules, duration, question selection, and presentation copy.
- `src/quiz.js` — reusable challenge-session logic configured by the selected mode instead of owning the whole app flow.
- `src/data.js` — expanded, tagged question bank and curated tour content.
- `src/ui.js` — render application navigation separately from mode-specific overlays.
- `src/scene.js` — expose scene commands needed by Guided Tour and Planet Lab while preserving current interaction behavior.
- `src/storage.js` — optional local-only settings, best scores, and discovered facts with a versioned schema.
- `src/styles.css` — menu, mode cards, onboarding, pause/results, and responsive presentation layouts.
- `src/xr.js` — WebXR session entry and input adapters when headset testing becomes available.

Verification target: Every mode must be completable with mouse, keyboard, and touch; menu and pause transitions must not reload GLB assets; returning to the menu must cleanly reset the active session and focused/inspected planet; browser and future WebXR inputs must share the same mode commands; the production build and 1440x900 presentation flow must remain stable.

Verification completed:

- Production Vite build passes.
- Chrome verification completed at 1440×900 and 390×844 with zero runtime errors after the V2.1 scene-first redesign.
- Mission Control now uses a compact mission rail with a deliberately clear 3D staging zone; the supplied planets remain directly selectable from the menu.
- Route selection previews both routes over the live museum rather than replacing it with a full-screen card layout.
- Guided Tour uses a compact contextual HUD, optional quick facts, and a planet-triggered detail panel; the current object stays visible and rotatable.
- Challenge Run uses a compact question HUD and accepts answers by selecting the 3D planets, with small button alternatives retained for accessibility.
- Guided Tour narration was verified entering playing and paused states, Replay was exercised, and both tour MP3 and Button Select SFX playback calls were observed in-browser.
- Supplied GLB models now include invisible model-scaled interaction volumes to make direct selection reliable without affecting rendering.
- Quick facts open as a small transient card below the centred tour planet rather than replacing the scene.
- Mission Control, route selection, onboarding, narration controls, Planet Lab, comparison, Challenge setup, correct/incorrect feedback, retry, Passport, and responsive layouts were exercised.
- Browser console contains three non-fatal GLTFLoader warnings for the deprecated specular/glossiness extension retained by supplied model files.
- Meta Quest session, controller rays, hand-pinch selection, and immersive DOM overlay still require headset testing.

Approved defaults:

- Retain the current Orbital Gallery logo.
- Target Meta Quest 3 while retaining Quest 2 compatibility.
- Support controllers and hand tracking, with controllers as the reliable fallback.
- Use a cinematic but scientifically credible Guided Tour tone.
- Offer three difficulty levels and make the timer optional.
- Save settings, discoveries, and scores locally without accounts.
- Build and verify locally first; prepare Vercel deployment later.
- Do not add submission branding or a model-credits interface to this prototype.
- There is no fixed deadline.

Asset inventory:

- Received: `mercury.glb`, `venus.glb`, `uranus.glb`, `neptune.glb`, `moon.glb`, and `sun_model.glb`.
- Existing: Earth, Mars, Jupiter, Saturn, and telescope GLBs.
- The Sun GLB is approximately 28.8 MB and should be optimized for browser/WebXR delivery while retaining the original supplied file unchanged.
- Received audio: `Menu.mp3`, `Ambient Space Sound.mp3`, `Button Select.mp3`, `Grab.mp3`, `Correct.mp3`, and `Wrong.mp3`.
- Audio mapping: Menu loops in Mission Control; Ambient Space Sound loops during all three modes; Button Select confirms UI and answer selections; Grab plays only when a planet/object grab begins; Correct and Wrong play once when answer feedback is committed.
- Menu and experience ambience crossfade rather than overlap. Audio begins only after user interaction to comply with browser autoplay restrictions. The mute preference and volume are saved locally.
- Guided Tour voice-over has been supplied and split into 13 mapped clips under public/audio/tour/. Voice-over playback is limited to Guided Tour states.
- Optional future assets, not required for V2: telescope-observatory content.
- Not required from the user: menu icons, gesture diagrams, UI panels, badges, comparison graphics, loading animation, or WebXR controller/hand meshes; these can be created in the interface or supplied by the WebXR runtime.
- Content to prepare in-project: curated Guided Tour script, comparison missions, and a difficulty-tagged question bank of roughly 24–32 questions. Drafts can be produced during implementation and then reviewed by the user.
- Review deliverable: outputs/orbital-gallery-v2-content-package.md contains menu copy, two tour routes, Planet Lab missions, 24 questions, Passport achievements, onboarding, results, and the full state/screen structure.

## V2.3 proposal — Solar System Explorer (awaiting approval)

Summary: Replace the current panel-led Planet Lab with a navigable heliocentric orrery. The Sun, eight planets, orbital paths, and the Earth–Moon system become the primary interface; selecting a world moves from system overview into an interactive study state without leaving the scene.

Context: The current Lab reuses the generic collection layout, a mission list, comparison tray, bottom object dock, and inspection drawer. It exposes features but does not teach spatial relationships or create a distinct exploration loop. `src/scene.js` currently supports only shelf-like row layouts, while `src/app.js` and `src/ui.js` treat Lab as missions plus comparison state.

System Impact: Lab state becomes an explorer state with `overview -> approaching -> focused -> overview` transitions, an active visual lens, simulation speed, selected object, pinned comparison object, and optional discovery prompt. The scene owns orbital positions and camera staging; the app owns semantic mode state and progress; the UI derives compact controls from that state. Existing object metadata, inspection progress, comparison data, achievements, and shared browser/WebXR selection commands remain authoritative.

Approach: Use a cinematic educational scale: correct planetary order and orbital hierarchy, compressed distances for usability, and an optional scale lens for relative size. Keep the centre of the screen free. Overview shows the living Solar System; focus mode centres one interactive world and opens a narrow right-side dossier with Overview, Environment, Moons, and Study sections. Optional discovery prompts replace the permanent mission column.

Changes:

- `src/scene.js` — add heliocentric orbital layout, slow orbital animation, camera approach/return transitions, focus staging, orbit-path visibility, scale presentation, and major-moon markers.
- `src/app.js` — replace Lab session state with Explorer state; coordinate overview/focus lifecycle, lenses, time controls, discoveries, and pinned comparison.
- `src/ui.js` — replace mission list and large comparison console with a compact explorer HUD, time/lens controls, world dossier, contextual discovery prompts, and compare pin.
- `src/data.js` — add orbital-display values, temperature/gravity/distance fields, major moons, study topics, and curated discovery prompts while preserving existing facts.
- `src/styles.css` — add scene-first Explorer HUD, vertical dossier, timeline control, lens legend, and responsive/VR-safe layouts.
- `src/storage.js` — preserve inspected-object progress and add completed Explorer discoveries without breaking existing local saves.

Verification:

- All eight planets appear in correct order around the Sun; Earth–Moon relationship remains clear.
- Overview supports orbit, zoom, hover/point labels, and direct selection without a blocking panel.
- Selecting every world enters focus mode, keeps the planet centred and rotatable, and shows correct dossier content.
- Return-to-system restores the prior overview cleanly; repeated focus/return cycles do not drift object positions.
- Lens, time, comparison, Passport, pointer/touch, and WebXR input paths use shared commands.
- Production build and browser flows pass at desktop and mobile sizes; physical Quest validation remains hardware-pending.

## V2.4 — Deep Space Explorer (implemented and verified locally)

Summary: Replace the museum stage in Solar System Explorer with a dedicated deep-space environment and rebuild the orrery around collision-safe spatial bands. Add composable information overlays for labels, orbits, moons, and distances without covering or intersecting the planets.

Context: The Explorer currently shares the museum floor, architectural ring, fog, and lighting from `buildEnvironment()` with every other mode. Its compressed `orbitRadius` values position model centres but do not account for the rendered Sun and planet radii, so inner worlds can visually intersect the Sun. The current lens selector is mutually exclusive and cannot combine independent educational overlays.

System Impact: `src/scene.js` gains explicit environment profiles (`museum` and `deepSpace`), collision-safe explorer layout data, distance-line rendering, and automatic system framing. `src/app.js` remains the source of truth for Explorer configuration and gains an overlay set plus a distance origin/target. `src/ui.js` derives a compact Layers control from that state. Guided Tour and Challenge Run retain the museum environment and are not visually changed.

Approach: Use a readable scientific model rather than claiming one literal scale. Default presentation preserves correct order and relative hierarchy while enforcing a minimum edge-to-edge clearance around every body; a separate Relative Size view shows more faithful size ratios. Render the galaxy as an infinite environment layer, not a giant physical object competing with the planets. Distance information uses one chosen origin (Earth by default) and one highlighted destination at a time, preventing the 45-line clutter created by showing every pair simultaneously.

Changes:

- `src/data.js` — replace ad hoc orbit radii with display bands, body display radii, clearance rules, astronomical distance values, and overlay definitions.
- `src/scene.js` — toggle museum/deep-space environments by mode; remove the floor, outer stage ring, pedestals, and architectural frame from Explorer; add a galaxy sky environment, sparse depth stars, collision-safe positioning, automatic camera fit, labels, measurement lines, and endpoint markers.
- `src/app.js` — own enabled Explorer overlays, distance origin, selected destination, scale presentation, and clean reset behavior when leaving the mode.
- `src/ui.js` — replace the mutually exclusive lens-only control with compact View plus Layers controls: Orbits, Labels, Moons, and Distances; show distance details only for the active pair.
- `src/styles.css` — create a minimal floating Layers panel, unobtrusive spatial labels, and compact distance readout while preserving the centre of the scene.
- `public/environment/` — contain the approved galaxy panorama or optimized galaxy asset and any optional nebula/star layers.

Invariants:

- No two rendered body bounds may intersect in default or relative-size presentation.
- Orbit order always remains Mercury through Neptune, regardless of animation phase.
- Explorer environment changes never leak into Guided Tour, Challenge Run, or Mission Control.
- Distance overlays never show every pair simultaneously; Earth is the default origin and the selected world is the destination.
- Dynamic planet-to-planet values are labelled as simulated separation, while each planet's mean distance from the Sun remains separately identified.

Verification:

- Run automated minimum-separation checks for every animation phase sample and every scale presentation.
- Verify Explorer contains no museum floor, pedestal, stage ring, or architecture while all other modes retain them.
- Exercise every overlay independently and in combination; confirm labels and distance annotations remain legible without obscuring planets.
- Test Earth–Sun, Earth–Venus, and outer-planet measurements and confirm units and dynamic/static wording.
- Verify focus, dossier, comparison, return-to-system, desktop/mobile framing, and production build.
- Complete Quest visual/performance validation when hardware is available.

Implementation result:

- `need_some_space.glb` was accepted as a lightweight 50,000-point unlit galaxy cloud and combined with a procedural deep-space sky.
- `high_resolution_solar_system.glb` was evaluated but not used because its single animated rig would duplicate the supplied individual worlds and weaken direct selection, scaling, and collision control.
- Explorer now switches to an isolated deep-space environment; Mission Control, Guided Tour, and Challenge Run retain the museum environment.
- Readable and Relative Size presentations pass adjacent-orbit clearance checks. The default camera uses a higher orbital overview so physically separated worlds also read as separated in the initial screen composition.
- Orbit paths, labels, major moons, and Earth-based distance measurements can be enabled independently and combined.
- Desktop overview, Earth focus/dossier, layer toggles, paused motion, and 390×844 responsive framing were verified in Chrome with no runtime errors. Three existing non-fatal GLTF material-extension warnings remain.

## V2.5 — centred Mission Control, protected quiz view, active VR entry (implemented and verified locally)

Summary: Recompose Mission Control around the live planets, prevent Challenge inspection from opening the generic information drawer, move Guided Tour route choices into a compact bottom-left rail, and turn Enter VR into a capability-aware setup flow. Add a bounded set of interaction beats to Guided Tour so narration supports exploration rather than replacing it.

Context: Challenge selections already use the compact question HUD, but a double-click follows the generic `onInspect()` path and sets `inspectedKey`, which renders the shared fact drawer. Mission Control still uses the V2.1 left-aligned introduction and left mode rail; its row layout uses fixed centre spacing that does not account for the Sun's rendered radius. Route selection is compact but still spans the lower scene from both sides. The WebXR bridge can request an immersive session and ray-select planets, but unsupported desktop browsers see only a generic message, and immersive operation currently depends too heavily on DOM overlay controls.

System Impact: The app controller remains the source of truth for view and session state. Challenge inspection becomes an answer-only invariant. The scene gains a dedicated menu composition rather than reusing the generic collection row. VR support becomes a capability object and preflight state instead of a single boolean; browser, controllers, and hands still dispatch the same semantic actions.

Design direction:

- Palette: Void `#02050d`, deep blue `#07152c`, signal blue `#58b8ff`, discovery teal `#40e0b0`, solar gold `#f2c078`.
- Type: retain the current compact sans-serif system; reduce copy rather than adding decorative display type.
- Mission Control composition:

  ```text
                  Explore our Solar System

            [ live, centred planetary composition ]

       [ Guided Tour ] [ Explorer ] [ Challenge Run ]
  ```

- The planets are the memorable element. Header and mode options remain quiet, centred, and outside the planetary interaction field.
- Route selection uses one compact bottom-left rail containing Rocky Worlds and Giant Worlds side by side; it does not cover the centred route-preview planets.
- Background depth uses the existing star and galaxy vocabulary at lower intensity than Explorer, with no additional decorative cards.

Approach:

- Add `setMenuCollection()` in the scene with body-bound-aware spacing and a centred shallow arc. The menu uses a restrained deep-space backdrop and hides pedestals/architecture that compete with the planets.
- Replace the menu introduction with one centred heading and a horizontal three-option dock near the bottom centre. Preserve discovery count and Help as low-priority utilities.
- In Challenge, both select and inspect gestures resolve through `answer()` while a question is active; no planet fact drawer is permitted in this mode.
- Keep Guided Tour's existing three-zone playing layout, then add three optional interaction beats: narration-linked hotspots, rotate-to-discover prompts, and one short knowledge pulse before advancing. Each has a visible button alternative and never blocks replaying narration.
- Replace the disabled VR button with a preflight flow that reports the actual capability state, explains stationary movement, and only requests `immersive-vr` from an explicit launch action. In-headset controls use scene-native 3D actions so the experience does not depend on DOM overlay support.

Changes:

- `src/app.js` — enforce the Challenge answer-only inspection path; route menu entry through the dedicated scene composition; add XR preflight/launch state and Guided Tour interaction state.
- `src/scene.js` — add collision-safe centred menu staging, lower-intensity menu galaxy background, Guided Tour hotspot anchors, XR action targets, and stable camera framing.
- `src/ui.js` — replace the menu introduction with a centred heading and bottom-centre mode dock; create the bottom-left route rail; add tour discovery prompts and the VR setup/fallback dialog.
- `src/styles.css` — implement the new centred hierarchy, compact route rail, right-side-only factual surfaces, tour interaction affordances, responsive layouts, and VR preflight styling.
- `src/xr.js` — return detailed support status, request a more tolerant reference-space feature set, add controller/hand input feedback, snap turn and recenter controls, and expose scene-native action selection.
- `README.md` — document HTTPS, supported WebXR browser requirements, Meta Quest launch steps, stationary controls, desktop fallback, and physical-headset validation.

Guided Tour interaction bundle:

- **Discover hotspots:** two or three subtle markers appear on or around the active planet; selecting one reveals a single scientific observation.
- **Rotate to reveal:** one marker starts outside the initial view, prompting the visitor to rotate the planet with drag, controller grip, or hand pinch.
- **Knowledge pulse:** after narration ends, a compact one-question checkpoint appears; answering reveals a short explanation, while Skip/Next remains available.
- **Manipulation controls:** visible Pull closer, Reset view, Pause/Replay, and Next world actions provide alternatives to gestures.

VR readiness and limits:

- Target WebXR-compatible headsets and browsers, with Meta Quest Browser as the primary verified path; “every VR headset” cannot be guaranteed because the browser and runtime must expose `navigator.xr` and support `immersive-vr`.
- Production must be served over HTTPS. Vercel is the recommended delivery path; localhost is only suitable when opened on the same device.
- Default comfort model remains stationary seated/standing. Head movement provides 6DoF viewing; controller/hand rays select, grip/pinch manipulates, thumbstick provides snap turn, and Reset view recentres the content.
- Desktop without an immersive runtime remains fully functional and receives exact headset launch instructions instead of a dead button.
- Final compatibility sign-off still requires a physical headset because stereo comfort, controller ray alignment, hand pinch, frame rate, and browser permission prompts cannot be proven in a flat desktop browser.

Verification:

- Challenge: single-click, double-click, controller select, and hand select answer the question without opening a fact drawer; feedback never covers the planets.
- Mission Control: centred header, all planets, and three mode options remain non-overlapping at 1536×768, 1280×670 Quest Browser panel size, and 390×844.
- Menu spacing: adjacent displayed body bounds pass minimum-clearance checks and the Sun never intersects its nearest neighbour.
- Route selection: both cards remain in the bottom-left rail and do not overlap the preview planets at desktop/Quest panel sizes.
- Guided Tour: narration, hotspots, rotate discovery, knowledge pulse, Replay, Skip/Next, and right-side facts work together without blocking the planet.
- VR: capability states cover ready, insecure origin, unavailable API, unsupported immersive session, permission denial, active session, and clean exit; run desktop emulation where possible and complete physical Quest validation later.
- Production build, browser console, audio regression, and mode-to-mode environment cleanup pass.

Implementation result:

- Mission Control now keeps its heading above a centred, collision-safe live composition and places all three mode choices in a readable bottom-centre dock.
- Guided route cards are grouped in a compact bottom-left rail and remain clear of the route-preview planets.
- Guided Tour narration was observed in playing and completed states; Pause, Replay, hotspots, Pull closer, Reset view, and the Sun knowledge pulse were exercised in Chrome.
- Challenge dock hover no longer re-renders the interface before click completion. Planet answers now resolve reliably, preserve the centre scene, and show selected-world details only in the compact right rail.
- Enter VR reports secure-context, WebXR API, and immersive-session readiness before launch and retains a complete desktop fallback.
- Desktop and 390×844 layouts were visually checked with zero runtime errors. The three supplied-model GLTF material-extension warnings remain non-fatal.
- Production build and ZIP packaging passed. Physical Meta Quest validation remains the only hardware-dependent item.

## V2.6 — Earth eclipse laboratory (implemented and verified locally)

Summary: Add Solar Eclipse and Lunar Eclipse as dedicated phenomena inside Solar System Explorer. Both experiences use a focused Earth–Moon–Sun laboratory with a scrub-able timeline, playback speed, phase labels, shadow geometry, and research-backed impact readouts while preserving the existing Explorer overview and planet dossier flow.

Context: Explorer state currently owns `overview`, `focused`, and `compare` phases in `src/app.js`; `src/scene.js` owns the heliocentric layout and focused-world staging; and `src/ui.js` derives the left overview HUD plus the right world dossier. Earth already has the Moon model and a dedicated dossier, but there is no phenomenon lifecycle or scene mode. NASA describes solar eclipses as the Moon’s umbral and penumbral shadows crossing Earth, and lunar eclipses as the Moon crossing Earth’s penumbra and umbra. NASA research also supports localized solar-eclipse cooling and ionospheric/radio effects, plus rapid lunar-surface cooling and red atmospheric refraction during lunar eclipses.

System Impact: `state.lab` remains authoritative and gains a single `eclipse` object only while `phase === 'eclipse'`. It owns eclipse type, normalized progress, play/pause state, speed, selected impact layer, and current phase. `src/scene.js` receives that derived state and owns only spatial/visual presentation. Returning to Earth or the system disposes the eclipse scene and restores prior Explorer settings, preventing simulation state from leaking into Guided Tour, Challenge, or WebXR.

Approach: Expose both simulations in two places: a compact Phenomena section in the Explorer overview and contextual actions in Earth’s dossier. Entering either action hides unrelated planets, keeps Earth as the visual anchor, and stages the Sun and Moon only as required to explain the alignment. The solar experience follows the Moon’s shadow across Earth; the lunar experience follows the Moon through Earth’s shadow. The timeline is an explanatory compressed model, not an ephemeris or prediction tool, and the interface says so explicitly.

Changes:

- `src/data.js` — add research-backed eclipse phase definitions, impact channels, explanatory copy, timing labels, and NASA source links.
- `src/app.js` — add `startEclipse`, play/pause, seek, speed, impact-layer selection, replay, and exit transitions under Explorer state.
- `src/scene.js` — add a reusable eclipse laboratory group with Sun/Earth/Moon staging, umbra and penumbra cones, animated alignment, solar shadow sweep, lunar red-light treatment, and deterministic progress updates.
- `src/ui.js` — add the Explorer Phenomena controls, Earth dossier actions, compact simulation HUD, timeline, phase strip, speed controls, impact readouts, and return actions.
- `src/styles.css` — add responsive, scene-first eclipse controls that preserve the central 3D model and keep educational content in narrow side rails.
- `README.md` — document the two simulations, scientific scope, controls, and limitation that the compressed visualization is not a date/location eclipse predictor.

Verification:

- Enter both simulations from the Explorer overview and from Earth’s dossier; confirm unrelated planets disappear and Earth remains the visual anchor.
- Exercise play, pause, replay, scrub, 0.5×/1×/2×/4× speed, impact selection, and return-to-Earth/system transitions.
- Verify solar phase progression, umbra/penumbra labels, totality/corona moment, localized impact copy, and solar-viewing safety note.
- Verify lunar penumbral/partial/total phases, red totality treatment, thermal readout, and Earth-shadow geometry.
- Verify desktop and 390×844 layouts, reduced motion, keyboard/touch controls, mode cleanup, zero runtime errors, and production build.
- Complete physical Meta Quest comfort and controller testing later; browser interaction remains the immediate acceptance target.

Research basis:

- NASA Eclipse Geometry: https://science.nasa.gov/eclipses/geometry/
- NASA Eclipses and the Moon: https://science.nasa.gov/Moon/eclipses/
- NASA upper-atmosphere impacts: https://science.nasa.gov/solar-system/skywatching/eclipses/solar-eclipses/the-impact-of-solar-eclipses-on-the-structure-and-dynamics-of-earths-upper-atmosphere/
- NASA lunar thermal observations: https://ntrs.nasa.gov/api/citations/20230010150/downloads/montanaro_TIRS_eclipse_SPIE_12686.pdf

Implementation result:

- Solar Eclipse and Lunar Eclipse can be launched from both the Explorer overview and Earth's dossier.
- Each lab isolates the Sun–Earth–Moon alignment, preserves the 3D scene as the visual focus, and keeps science content in compact left and right rails.
- Play, pause, replay, timeline scrubbing, 0.5×/1×/2×/4× speed, phase progression, impact tabs, safety/scope notes, and return transitions are implemented.
- Solar totality reaches the corona and 100% modeled shadow effect; lunar totality reaches the red-light treatment and 100% modeled shadow effect.
- Desktop and 390×844 layouts were visually verified in Chrome with zero runtime errors. The three existing non-fatal GLTF material-extension warnings remain.
- Production build passes. Physical Meta Quest validation remains hardware-dependent.
