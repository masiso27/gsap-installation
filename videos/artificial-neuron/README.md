# Artificial neuron: narrated explainer (1080x1920, 1:44)

- `script.json`: narration text and pauses. `voice.py <kokoro dir>` turns it into audio and `timeline.json` (word timings).
- `stage.js`: the animation; every cue is tied to a spoken word. Open `stage.html` through a local server and call `draw(seconds)`.
- `mix.py`: adds the generated background music. `node render.cjs video out.mp4` renders the picture.
- Then join them: `ffmpeg -i out.mp4 -i mix.wav -c:v copy -af loudnorm=I=-15:TP=-1.5 -c:a aac artificial-neuron.mp4`

Voice: Kokoro v1.0 (`kokoro-onnx` GitHub release), stock synthetic voice `af_heart`.
