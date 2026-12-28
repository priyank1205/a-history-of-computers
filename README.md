# The Working Museum

Open the base URL or `#museum` for the shared entrance. The computer opens a pixel editor that shares its drawing with Computing, and the chair opens its design studio. The folded orange mark in either history returns to the museum.

- `#museum/histories` brings the collection covers into view.
- `#museum/time` opens the Time Machine at the last date explored, starting with 1984. Use `#museum/time/1984` to open that stop directly.
- `#museum/exhibits` searches both collections by name, date, maker and keywords. Press `/` from the entrance to focus search.
- `#museum/workshops` opens eight experiments. Each also opens from its exhibit and links to a related workshop in the other history. Searching for “workshops” in All exhibits filters the catalogue to those eight objects.
- `#museum/tours` offers three four-stop tours that cross between histories. The guide at each stop suggests a small experiment.
- `#museum/visit` shows recent exhibits, bookmarks and a gallery of workshop edits. Experiments, the cover drawing and the current tour stay in this browser when storage is available. Browsing still works with storage disabled.

## Time Machine

Turn the dial, drag the scale, click a date or use the previous and next controls. Left and right step through the dates. With the scale focused, Home and End reach the boundaries and Page Up and Page Down move five stops. Play advances every ten seconds. Jump to date accepts years, decades, objects and people. Copy link preserves the current date and any selected route.

The scale gives each of the 50 stops equal space. The dates on the objects distinguish contemporary events from earlier or later comparisons. A period can represent an example whose exact year is unknown. The counting table has no single date, so it appears as a companion at the first stop. The Macintosh at the 1984 stop is a special study for the timeline. The catalogue retains 56 exhibits. A date shared by several objects includes additional links, such as the OXO peeler in 1990.

The four short routes live alongside the editorial pairings in `dist/time/stories.js`. `dist/time/timeline.js` collects dates from the registered histories. Additional dated objects automatically appear in chronological order. Give each new stop a pairing, a short story and an experiment prompt. Add period labels when the sorting year is approximate. Extend the regression tests in `scripts/verify-time.mjs` when adding exhibits. Each route uses the same canonical year key as the main timeline, for example `#museum/time/1953/pattern`.

## Workshops

The workshops use `#museum/workshops/<id>`. The registry in `dist/workshop/index.js` pairs activities with the catalogue and each other. The same registry supplies the home and collection strips, exhibit links, and My visit. `records.js` contains the historical notes and sources. `covers.js` draws the eight posters.

| Computers | Design | Shared idea |
| --- | --- | --- |
| `jacquard` • punch cards | `morris` • print a repeat | Repetition and alignment |
| `binary` • follow the carry | `icons` • draw a desktop icon | Bits as numbers and pictures |
| `baby` • run five instructions | `braun` • change record speed | Reading a stored sequence |
| `arpanet` • change a network | `responsive` • reflow a journal | Delivery and display |

The loom reads one byte per row from the Macintosh on the museum cover. The icon editor doubles each pixel in both dimensions. The Mac preset makes a copy so editing a pattern leaves the cover intact. A saved workshop takes precedence over a new cover drawing until the visitor chooses Mac again. The textile, icon and magazine workshops export SVG files locally.

Workshop modules supply a title, a brief prompt and a mount function. The function accepts a host, previously saved input and a save callback. It may return a cleanup function. Playback starts only on demand and stops on navigation. The standalone HTML includes the synthesizer, story text, experiments and illustrations. External sources require a connection.

## Adding a history

1. Create its overview, exhibit pages, and stable hash routes. Register its adapter in `dist/museum/catalog.js`. Set the collection ID, name, title, description, link, era count and jacket. For each exhibit supply an ID, title, year, display date, summary, kind, link, array of search terms, and preview image. Keep IDs stable because bookmarks reference them.
2. Place local WebP images under `dist/plates/` and declare literal paths in an `artwork.js` module for offline packaging. A jacket should leave the left half clear for type. Add image provenance to `ARTWORK.md`.
3. Add the route handler to `navigate` in `dist/collection.js`. Call `museum.room(key, hash, controls)` on entry to an exhibit. The controls element anchors the bookmark and tour guide. On an overview, call `museum.clearRoom()`. Add a link back to `#museum` in the new header. Cards, counts, search filters, surprise visits and progress derive from the registry.
4. To feature the history on a tour, add a cover reference and ordered exhibit keys with short prompts to `dist/museum/visit.js`. Run `npm run verify` and `npm run offline`, then check the overview, direct entry, back navigation, bookmarks and tours in a browser.

## Design collection

Open `#design` for the second collection, `#design/timeline` for its six eras, `#design/connections` for seven machines and their related design decisions, or `#design/studios` to search by designer, product or idea. Each studio has its own link, such as `#design/valentine` or `#design/sketchpad`. Four six-stop trails connect physical and digital design. Visit a computing exhibit from any of the 16 linked studies and use the return link to pick up the trail. Existing Computing and Design deep links retain their destinations.

Each of the 24 studios has a brief, working controls, comparison with the starting version, undo, three short historical sections and references. The 12 physical objects have 68 configurations and the 12 digital studies have 142. The browser saves the visitor’s choices locally. The physical studios work without WebGL using matching stills in `dist/plates/design/models/`. These 820 × 570 renders come from the same Three.js viewer, with the camera settings in `physical-labs.js`. Recreate affected images after changing geometry or camera settings. File suffixes give the choice index for each control in order.

`scripts/verify-design.mjs` checks all experiment states, geometry, embedded SVG controls, the guide, source URL structure and artwork. The external references are intentionally separate from the offline exhibit. The diagrams, model variations, control readings, and images illustrate the design problems. Only the historical essays and references describe the documented objects and events. See [ARTWORK.md](ARTWORK.md) for visual provenance.

## Computing collection

A chronological, seven-era history with 32 connected interactive exhibits, from physical counters to parallel machines and error-correction experiments. The site is buildless HTML, CSS, JavaScript, Canvas 2D, and Three.js. Serve `dist/` through any static HTTP server.

## Visitor experience

- The overview at `#history` introduces seven eras. Visitors can swipe or use the arrow keys on the featured object carousel. Select the Macintosh to draw an 8×8 bitmap, read each row as a byte and display the result on the cover.
- The timeline at `#timeline` switches between a gallery and a list. Each era has its own URL such as `#era-electronic`. The exhibit catalogue lets visitors switch between previews of the actual 3D models and their working diagrams. Press `/` to focus search.
- A full-chronology route connects every selected moment, and explains the transition between each pair of objects. Parallel paths such as PARAM and quantum error correction are explicitly identified.
- Each room keeps the controls beside the object on desktop and below it on smaller screens. People, place, historical context and sources accompany the demonstration.
- Seven era links lead back to the corresponding historical chapter. The complete searchable object catalogue is also available.
- Sound starts off. The waveform button enables synthesized feedback for navigation, input and demonstration steps.
- Each room connects its motivating question, earlier constraint, new capability, and mechanism.
- The 3D model is the initial view where WebGL is available. The mechanism view follows a bounded calculation.
- 3D objects support drag rotation, wheel/pinch zoom, component selection, camera focus, explode/collapse, and an optional turntable. Model-dependent inputs can also be operated on the object. These include half-adder switches, loom selectors, tape cells, Alto pixels, memory addresses and fault sites. Equivalent form controls remain available.
- Experiments have play/pause, previous/next phase, and playback speed. Named phases and continuous rewind sit inside the optional sequence inspector. Reduced motion advances one phase at a time.
- Binary inputs and tape cells can be toggled individually. Six loom selectors support all 64 patterns. The Alto study accepts any of 64 pixels. The Web study has operable document links and a request/response sequence.
- The overview offers an explicit resume control. Local browser storage remembers exhibit positions. Idea excursions retain a separate return stack, including the original table and calculator state.

## Files

`collection.js` coordinates navigation and demonstration state. `stories.js` contains mechanism-level interpretive copy. `history-data.js` defines the seven eras, historical names, human context, transitions and additional evidence. `history-views.js` builds the overview. `bitmap.js` handles drawing on the cover and `sound.js` generates optional audio feedback. `artwork.js` maps the eight illustrations and 32 catalogue previews to WebP files in `dist/plates/`. See [artwork credits](ARTWORK.md). The fonts in `dist/fonts/` include the corresponding SIL Open Font Licenses. `early.js`, `mid.js`, `modern.js`, and `frontier.js` define the study inputs, phase results, and working diagrams. `collection-model.js` supplies a damped perspective camera, ray-picked component selection, focus, zoom, exploded views and a user-started turntable. The explicit builders in `dist/models/` define 30 distinct model assemblies and phase-driven movement. `dist/models/studio.js` handles lighting, contact shadows and the camera fit. Each model includes named parts with explanatory inspection text. The original table and Pascaline retain their separate textured geometry and gain camera damping, wheel/pinch zoom and hover feedback. The original table and Pascaline use `app.js`, `model.js`, and `scene.js`, with an illustrated fallback.

The source manifest retains the existing Site identity. Source files and deployment versions are managed through Sites.

## Verification

Use Node 22.13 or later. Install development dependencies with `npm install`, then run `npm run verify`.

The DOM checks cover the bitmap editor, carousel, both timeline layouts, and model and diagram previews. They follow the full seven-era, 32-stop chronology, overview entry and resume, direct exhibit routes, historical context, every option and phase, custom input changes, source panels, filtering, backward steps, rewind, exact thread returns, persistence, reduced motion, and the complete original-exhibit integration. The model checks construct real Three.js scene graphs with a stub renderer and verify finite geometry bounds and transforms for all option/phase combinations. CSS and all bundled modules are parsed. Separate 3D interaction tests exercise selection, focus, zoom, explode, direct ray-picked switch input, orbit, wheel handling and turntable cancellation. Additional model-state checks sample fractional phases and exploded poses and compare selected visible outputs with the demonstration semantics.

The automated npm checks use a stub renderer. For visual QA, serve `dist/` with a static HTTP server and check the real models, including the counting table and calculator cutaway. The default-view catalogue thumbnails in `dist/plates/models/` are WebP captures of the live browser scenes on a 540 × 328 stage without controls or annotations. Regenerate affected thumbnails after changing models. The scripts `export-models.mjs`, `render-models-cpu.py` and `render-models.py` support separate offline geometry review.

This edition was also checked in Chromium with desktop and emulated touch viewports. Smoke tests exercised the online 3D experience and the disconnected standalone file with WebGL disabled. Physical devices and other browser engines still need independent review.

## Offline edition

`npm run offline` writes three self-contained editions beside the checkout. `The-Working-Museum.html` opens the shared entrance, `Counting-Table.html` opens Computing and `A-History-of-Design.html` opens Design. Each includes both collections and bundles the modules, stylesheets, illustrations, previews, texture images, fonts and third-party license notices. Historical evidence links still require a connection.

## Historical fidelity

The collection is a set of original, bounded teaching studies. Geometry, room layouts, scale, shortened programs, and several internal connections are schematic. Object records describe the specific abstraction and link to evidence. Use the linked records for historical dimensions and internal layouts.

The exascale room was reviewed against the November 2026 TOP500 list on 18 November 2026. The earlier June edition remains in the saved source history. Quantum error correction is explicitly a repetition-code analogy for one error type, separate from the documented surface-code experiment. Contemporary rooms identify the system, date, and measured workload. Rankings apply to that workload.
