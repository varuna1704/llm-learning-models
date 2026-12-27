export type Embedder = (text: string, options: { pooling: 'mean'; normalize: boolean }) => Promise<{ data: ArrayLike<number> }>;

const MODEL_BYTES = 22_972_370; // used for the progress when the server sends no size

/** Reads a large file once, reports progress and returns it in one piece. */
async function download(url: string, onProgress: (percent: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
  const total = Number(res.headers.get('Content-Length')) || MODEL_BYTES;
  const reader = res.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress(Math.min(99, Math.floor((loaded / total) * 100)));
  }
  return new Blob(chunks).arrayBuffer();
}

/** Loads the language model. Everything comes from this site, no outside server is needed. */
export async function loadEmbedder(onProgress: (percent: number) => void): Promise<Embedder> {
  const [{ env, pipeline }, { default: wasm }, { default: mjs }] = await Promise.all([
    import('@huggingface/transformers'),
    import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'),
    import('onnxruntime-web/ort-wasm-simd-threaded.mjs?url')
  ]);
  env.allowLocalModels = true;
  env.allowRemoteModels = false;
  env.localModelPath = '/models/';
  env.backends.onnx.wasm!.wasmPaths = { wasm, mjs };
  env.backends.onnx.wasm!.numThreads = 1;

  // The library asks for the model file more than once and is slow when the size is unknown.
  // This hands it one finished download, with its size.
  const files = new Map<string, Promise<ArrayBuffer>>();
  env.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!url.endsWith('.onnx')) return fetch(input, init);
    if (!files.has(url)) files.set(url, download(url, onProgress));
    const data = await files.get(url)!;
    return new Response(data, { headers: { 'Content-Length': String(data.byteLength), 'Content-Type': 'application/octet-stream' } });
  };

  const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8', device: 'wasm' });
  files.clear();
  return embedder as unknown as Embedder;
}
