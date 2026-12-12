# Sound style v1

The pop, catch and landing define the rhythm of a trick. Keep these transients clear over the song. The deck and trucks resonate separately. Each rolling surface changes the wheel tone and the spacing between axle impacts. Fade between contacts, stop rolling in the air and vary the take on repeated actions.

## Production library

The original 102 takes are marked delivered in `sfx/manifest.json`. The runtime index in `sfx/catalog.json` includes those takes, 12 new Spike vocals and seven Pantanal wildlife and ferry sounds. Each entry lists its stem, bus, loop flag and logical asset paths. Resolve the paths through the asset manifest. Fetch sounds on demand and load only the current stage's bed. The two languages in `data/captions.json` use the same stems, including the `sfx_` prefix.

Keep one-shot and looping contacts mono so the world panner controls their position. The stage beds, crowd, applause and busker arrangement are stereo. The 9.6 second stage loops use 400 ms of the ten-second master for their overlap. All runtime effects are little-endian 48 kHz, 16-bit PCM. World sounds use HRTF on desktop. Keep menu sounds centered. Music, effects, voice, ambience and UI have separate volume controls.

The unedited WAV masters in `sfx/sources/` were created for this project with ElevenLabs Sound Effects v3 on the owner's paid Creator plan. Their sidecars retain the prompts and settings. Spike's brief huff, chirp, grumble, whistle and shake are new performances. Apply the pitch in `data/skater.json` at playback. The dry takes are trimmed, filtered and layered with synthesized contacts. The bossa loop uses an original four-bar arrangement at 96 BPM. The single letter cue is pitched by the runtime as letters are collected.

## Rebuild and verify

Run commands from the project root with the source audio hydrated from Git LFS. For the offline production tools, provide FFmpeg with the ebur128 filter on PATH or set FFMPEG to the executable. The PCM renderer also requires Python 3 and NumPy. The checked-in library was rendered with Python 3.13, NumPy 2.5.5 and FFmpeg 9.0.

```sh
node tools/audio/import-music.ts
python3 -B tools/audio/render.py
npm run audio:check
npm run check
```

Music import reads the owner's catalog and scans the songs through a null sink for duration, integrated loudness and true peak. It copies the MP3s byte for byte. The measured metadata lives in `music/tracks.built.json`. A linear gain targets −16 LUFS subject to a −1 dBTP ceiling. Use `track.path` with the manifest for playback. The relative content hash in `track.url` is checked against the runtime file. Track 01 serves both intro and title. Keep the same streaming media element and playback position across that transition.

The effects renderer seeds each performance by logical path. It overlaps loop joins at equal power, moves the seam to a low-slope sample and measures the final PCM with FFmpeg, including the join. The level ceiling for every take is −20 LUFS maximum momentary and −1 dBTP true peak. `sfx/analysis.json` pins those measurements to the exact PCM bytes, and `sfx/layers.json` pins the source masters. Regenerate both whenever a layer or recipe changes.

The standalone audio check runs without Python or FFmpeg. It verifies source and runtime identities even when CI has LFS pointers for source masters. It also checks both languages, sample format, durations, loop continuity, fold-down to mono, true peak reports and an independent 400 ms K-weighted window at every sample. The foley tests send motion, surface, trick and wildlife events through the production adapter and check each emitted cue against the catalog.
