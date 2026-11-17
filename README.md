# A history of computers

A chronological, seven-era history with 32 connected interactive exhibits, from physical counters to parallel machines and error-correction experiments. The site is buildless HTML, CSS, JavaScript, Canvas 2D, and Three.js. Serve `dist/` through any static HTTP server.

## Visitor experience

- The default entrance is a historical overview at `#history`: seven dated eras, original era illustrations, people, context and entry points to all 32 exhibits.
- A full-chronology route connects every selected moment, with a contextual transition rather than a bare next-object link. Parallel paths such as PARAM and quantum error correction are explicitly identified.
- Each exhibit leads with its historical name, people, place and purpose. The light heading and full-width stage retain the established visual design.
- Seven era links lead back to the corresponding historical chapter. The complete searchable object catalogue is also available.
- The collection atlas includes working-diagram previews, search, and gallery filters.
- Each room connects its motivating question, earlier constraint, new capability, and mechanism.
- The object view emphasizes physical form; the mechanism view follows a bounded calculation.
- Experiments have play/pause, previous/next phase, and playback speed. Named phases and continuous rewind sit inside the optional sequence inspector. Reduced motion advances one phase at a time.
- Binary inputs and tape cells can be toggled individually. Six loom selectors support all 64 patterns. The Alto study accepts any of 64 pixels. The Web study has operable document links and a request/response sequence.
- The overview offers an explicit resume control. Local browser storage remembers exhibit positions. Idea excursions retain a separate return stack, including the original table and calculator state.

## Files

`collection.js` coordinates navigation and demonstration state. `stories.js` contains mechanism-level interpretive copy. `history-data.js` defines the seven eras, historical names, human context, transitions and additional evidence. `history-views.js` creates the overview and its original schematic era illustrations. `early.js`, `mid.js`, `modern.js`, and `frontier.js` define the study inputs, phase results, and working diagrams. `collection-model.js` constructs schematic object forms. The original table and Pascaline use `app.js`, `model.js`, and `scene.js`, with an illustrated fallback.

The source manifest retains the existing Site identity. Source files and deployment versions are managed through Sites.

## Verification

Use Node 22.13 or later. Install development dependencies with `npm install`, then run `npm run verify`.

The DOM checks follow the full seven-era, 32-stop chronology, overview entry and resume, direct exhibit routes, historical context, every option and phase, custom input changes, source panels, filtering, backward steps, rewind, exact thread returns, persistence, reduced motion, and the complete original-exhibit integration. The model checks construct real Three.js scene graphs with a stub renderer and verify finite geometry bounds and transforms for all option/phase combinations. CSS and all bundled modules are parsed.

**Verification boundary:** these checks do not render through a browser or GPU. This revision still needs visual review on desktop and touch devices, including lighting, text fit, GPU performance, and touch camera handling. Do not describe the geometry checks as screenshot or browser QA.

## Offline edition

`npm run offline` writes a single self-contained `Counting-Table.html` beside the checkout. It bundles all modules and all three stylesheets and embeds six texture images. Historical evidence links still require a connection.

## Historical fidelity

The collection is a set of original, bounded teaching studies. Geometry, room layouts, scale, shortened programs, and several internal connections are schematic. Object records describe the specific abstraction and link to evidence. These are not full machine emulators or exact historical replicas.

The exascale room was reviewed against the November 2026 TOP500 list on 18 November 2026. The earlier June edition remains in the saved source history. Quantum error correction is explicitly a repetition-code analogy for one error type, separate from the documented surface-code experiment. Contemporary rooms identify the system, date, and measured workload; they do not imply a general ranking across all workloads.
