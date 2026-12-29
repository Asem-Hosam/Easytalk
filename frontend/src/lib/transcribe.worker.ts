import {
  env,
  pipeline,
  type AutomaticSpeechRecognitionPipeline,
} from "@huggingface/transformers";
import wasmUrl from "../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url";

env.allowLocalModels = false;
const wasm = env.backends.onnx.wasm!;
wasm.numThreads = 1;
wasm.wasmPaths = { wasm: new URL(wasmUrl, self.location.href).href };
let model: AutomaticSpeechRecognitionPipeline | undefined;

self.onmessage = async ({
  data,
}: {
  data: { samples: Float32Array; language: string };
}) => {
  try {
    if (!model) {
      self.postMessage({ status: "Loading speech model for this device…" });
      model = await pipeline<"automatic-speech-recognition">(
        "automatic-speech-recognition",
        "onnx-community/whisper-tiny",
        { dtype: "q8", device: "wasm" },
      );
    }
    self.postMessage({ status: "Transcribing on this device…" });
    const result = await model(data.samples, {
      language: data.language,
      task: "transcribe",
      chunk_length_s: 25,
      stride_length_s: 4,
    });
    const text = Array.isArray(result)
      ? result.map((x) => x.text).join(" ")
      : result.text;
    self.postMessage({ text: text.trim() });
  } catch (error) {
    console.error("Local transcription failed", error);
    self.postMessage({
      error:
        "Couldn’t run the speech model. Check your connection and try again.",
    });
  }
};
