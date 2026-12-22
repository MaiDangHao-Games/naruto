# Arcane Combat VFX Lite

Two one-shot effects: Hero Crescent Slash and Combat Explosion. HD 512 x 512 at 60 FPS; native Retro 128 x 128 at 30 FPS. Combined straight-alpha PNG frames, paged sprite atlases and filtered JSON timing/pivot metadata. No independent layers, 1024/64 px, WebM, source or full sandbox.

## Getting started
Extract the ZIP. Open exports/<effect>/<style>/<size>/metadata.json. Import sequence/combined or atlases/combined. Use frame rectangles and FPS from JSON. Coordinates originate at the top left; anchor the sprite using normalized pivot. Both styles share a 60 Hz event clock; dispatch impactEvents at the given ticks and select frame floor(tick / holdTicks). Use nearest-neighbor filtering for Retro.

## License
Free for personal and commercial projects subject to LICENSE.txt. Standalone redistribution/resale is not permitted. AI-assisted production.

## Full collection
https://mstfgncr.itch.io/arcane-anime-combat-vfx
