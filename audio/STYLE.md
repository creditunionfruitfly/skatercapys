# Sound style v0

Keep Spike's wheel contact and landing easy to hear over the song. Let surface changes carry through a line. Blend rolling loops with speed and stop them when the board leaves the surface. Vary takes on repeated actions. Reserve the sharpest transients for a pop, a catch and a clean landing.

## Sources and mix

Use separate Web Audio buses for music, effects, voice, ambience and UI. Pan world sounds in 3D, with HRTF on desktop. Keep the UI centered. Cap every effect at −20 LUFS maximum momentary and −1 dBTP true peak. Check seamless loop joins, mono playback, and the legibility of captions before marking a take delivered.

Stream one enabled song through an HTMLAudioElement and the music bus. Start with a user gesture. The title and film share Track 01 and keep its playback position on transition. Preserve all twelve original recordings and catalog entries. Store measured gains and asset URLs separately. Never normalize, decode wholesale or re-encode an owner's song.

Source Spike's huffs, chirps, grumbles, whistle and wet shake from the owner's existing voice set. Confirm permission and add a provenance record before importing it. Pitch those samples with `voicePitch` from `data/skater.json`. Keep the voice set separate from the effects count.

## Inventory

`sfx/manifest.json` lists 102 planned files in groups. Each row names the exact stem, number of consecutive takes starting at 01, default caption and delivery status. For example, `sfx_push_quad` with three takes yields `sfx_push_quad_01.wav` through `sfx_push_quad_03.wav`. Append `_loop` before the take number for a looping source. The group name follows `sfx_`. Where relevant the final part of the stem identifies the surface. Derive localized caption keys from the stem. Show a loop's caption at the start or a change of surface.

Store stage beds in `audio/ambience/` and effects in `audio/sfx/`. Use LFS and a provenance sidecar for each source and runtime copy. Confirm a row as `delivered` only when every take exists and passes audio review. Export runtime sound under `public/assets/audio/`. Run `npm run audio:check && npm run check`. Production and in-game mixing follow in P4.
