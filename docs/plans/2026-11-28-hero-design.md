# Alpha Systems Homepage

November 28, 2026

The homepage follows an engineering progression. The opening corona and copy explain the company. Request paths give concrete examples, the trajectory shows how a project proceeds, and the rover imagery makes edge engineering tangible. The final panel assembles the same concept from requirements to subsystems and leads to the Project Builder.

- Preserve `public/corona.webp` as the image for Still. The GPU shader extends bright filaments from the original texture and delays the light packets as they move outward. Subtle and Vivid change their reach and intensity.
- Rotate three headlines on a twelve-second interval. Fade and blur the phrase and scramble a single word. Pause controls and reduced-motion preferences keep the presentation readable.
- Give each illustrative request path four to six checkpoints with a distinct layout and a short explanation. Mark the rover, test counts, and signal chart as examples.
- Use independent terrain, rover, and text layers for field parallax. Keep the other animations and illustrations as SVG, CSS, and Motion, alongside the existing shader.

## Reference Points

- [Animated Features Bento with Live Diagrams](https://21st.dev/@kedhareswer/components/ink-orbit-features) informed the combination of a diagram and small metrics panels.
- [Agent Trace](https://21st.dev/@n1m4mz/components/agent-trace) informed the selectable checkpoint progression.
- [NASA/JPL Perseverance component callouts](https://science.nasa.gov/mission/mars-2020-perseverance/rover-components/) and [NASA/JPL trajectory viewer](https://www.jpl.nasa.gov/news/follow-nasas-perseverance-rover-in-real-time-on-its-way-to-mars/) informed the drawing annotations and path treatment. The artwork and schematic are Alpha Systems concept illustrations.

## Generated Parallax Layers

Both images were edited with the built-in image tool, using the existing `public/edge-field.webp` as the source. The original remains in the repository.

**Terrain** (`public/edge-terrain.webp`)

> Use case: background-extraction and compositing. Edit the attached wide lunar rover photograph for the same website parallax shot. Create the clean SCENIC BACKGROUND PLATE. Remove only the entire rover and its shadow, revealing believable continuing basalt terrain and the cyan-lit mountain ridge behind it. Precisely preserve the original camera perspective, horizon placement, rock size, right slope, dark left-side copy space, low blue illumination, color grade and widescreen proportions. Moonlike rather than snowy. Do not add objects, stars, vehicles, people, lettering, grids, or overlays. Keep the near-black sky and small blue horizon light exactly as they are.

**Rover** (`public/edge-rover.webp`)

> Use case: background-extraction. Edit the provided image into an isolated transparent foreground cutout of its EXACT lunar survey rover. Preserve the vehicle's original 3/4 perspective, graphite industrial chassis, stereo camera head on the upright mast, sensor disc, thin antenna, cyan lights, wheel size and foreground illumination; reconstruct only the far-right wheel/body edge if clipped by the source. Show the entire tightly framed rover centered with small transparent margins. Keep the small valid ground-contact shadow immediately under the wheels only if alpha blends cleanly. Remove all sky, mountains and all foreground landscape. True alpha, no background color or checkerboard, no glow outline, no text.
