import { env, pipeline } from '@huggingface/transformers';
import { products, productText } from '../lib/catalog';

env.allowLocalModels = false;
env.backends.onnx.wasm!.numThreads = 1;
let extractor: Awaited<ReturnType<typeof pipeline<'feature-extraction'>>> | undefined;
let vectors: number[][] = [];

self.onmessage = async (
  event: MessageEvent<{ type: 'load' | 'query'; query?: string; requestId?: number }>,
) => {
  try {
    if (event.data.type === 'load') {
      extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
        dtype: 'q8',
        device: 'wasm',
        revision: '751bff37182d3f1213fa05d7196b954e230abad9',
        progress_callback: (progress) => {
          if (progress.status === 'progress')
            self.postMessage({
              type: 'progress',
              progress: Math.round(progress.progress),
              file: progress.file,
            });
        },
      });
      const embeddings = await extractor(products.map(productText), {
        pooling: 'mean',
        normalize: true,
      });
      vectors = embeddings.tolist() as number[][];
      self.postMessage({ type: 'ready' });
    } else if (extractor && event.data.query) {
      const result = await extractor(event.data.query, { pooling: 'mean', normalize: true });
      const queryVector = (result.tolist() as number[][])[0];
      const scores = Object.fromEntries(
        products.map((product, index) => [
          product.id,
          vectors[index].reduce((sum, value, i) => sum + value * queryVector[i], 0),
        ]),
      );
      self.postMessage({ type: 'result', scores, requestId: event.data.requestId });
    }
  } catch {
    self.postMessage({ type: 'error', requestId: event.data.requestId });
  }
};
