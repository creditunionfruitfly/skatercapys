# Sound conventions

- The Master owns `music/` with Sound sign-off. Preserve the owner's `01.mp3` through `12.mp3` and song metadata. Never re-encode, edit or replace a song. Each MP3 needs an `owner-licensed` sidecar. Track 01 doubles as the intro movie and title screen music. Both catalog references point at id 1.
- Use `npm run audio:check` for the catalog and `sfx/manifest.json`. Use sfx/catalog.json for the delivered inventory plus voice and wildlife. Keep effects in `sfx/` and stage loops in `ambience/`. Name effects `sfx_<group>_<name>[_<surface>][_loop]_<nn>.wav`. Use Git LFS and a `.prov.yaml` for each source and runtime file.
- Stream one song at a time through an `HTMLAudioElement` and the WebAudio music bus. Never decode a whole song. Respect playlist toggles, volume and now-playing credits. Keep derived gains and hashed URLs separate from the source tracks.
- Keep music, effects, voice, ambience and UI on separate buses. Use the project's new licensed Spike performances with `voicePitch` from `data/skater.json`. Caption gameplay sounds. Limit effects to −20 LUFS maximum momentary and −1 dBTP true peak.
- Put generated runtime audio under `public/assets/audio/`. Coordinate `src/audio/` changes with Engine. Run `npm run check` before submitting.
