import { ArrowUp, ArrowUpRight, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { recommend, type Answer, type Preferences } from '../lib/assistant';
import { money } from '../lib/catalog';
import { ProductImage } from './ProductCard';
import { Modal } from './Modal';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  recommendations?: Answer['recommendations'];
  mode?: string;
}
const FIRST_MESSAGE: Message = {
  role: 'assistant',
  text: 'Hey, collector. What’s missing from your rotation? Tell me a style, a budget, or a size. I’ll find a few pairs from the collection.',
};
const TIMEOUT_MS = 180_000;

export function Assistant({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([FIRST_MESSAGE]);
  const [query, setQuery] = useState('');
  const [preferences, setPreferences] = useState<Preferences>({});
  const [mode, setMode] = useState<'local' | 'loading' | 'ai'>('local');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const worker = useRef<Worker | null>(null);
  const pending = useRef<{ query: string; preferences: Preferences; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const list = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'instant' });
  }, [messages, busy]);
  const answer = (text: string, context: Preferences, scores?: Record<string, number>) => {
    const result = recommend(text, context, scores);
    setPreferences(result.preferences);
    setMessages((current) =>
      [
        ...current,
        {
          role: 'assistant' as const,
          text: result.text,
          recommendations: result.recommendations,
          mode: scores ? 'On-device AI matching' : 'Local catalog matching',
        },
      ].slice(-30),
    );
    setBusy(false);
  };
  const fallback = () => {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    setMode('local');
    setStatus(
      'AI couldn’t load or respond on this device. Local matching still works. You can retry anytime.',
    );
    if (pending.current) {
      answer(pending.current.query, pending.current.preferences);
      pending.current = null;
    }
    setBusy(false);
  };
  const enableAI = () => {
    setMode('loading');
    setStatus('Downloading the optional model…');
    try {
      worker.current = new Worker(new URL('../workers/stylist.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.current.onerror = fallback;
      worker.current.onmessage = (event) => {
        const message = event.data;
        if (message.type === 'progress') setStatus(`Loading model file: ${message.progress}%`);
        if (message.type === 'ready') {
          clearTimeout(timer.current);
          setMode('ai');
          setStatus('AI ready. Matching runs privately on this device.');
        }
        if (message.type === 'error') fallback();
        if (
          message.type === 'result' &&
          pending.current &&
          pending.current.id === message.requestId
        ) {
          clearTimeout(timer.current);
          answer(pending.current.query, pending.current.preferences, message.scores);
          pending.current = null;
        }
      };
      worker.current.postMessage({ type: 'load' });
      timer.current = setTimeout(fallback, TIMEOUT_MS);
    } catch {
      fallback();
    }
  };
  const send = (text: string) => {
    const trimmed = text.trim().slice(0, 300);
    if (!trimmed || busy) return;
    setQuery('');
    setMessages((current) => [...current, { role: 'user', text: trimmed }]);
    if (mode === 'ai' && worker.current) {
      setBusy(true);
      pending.current = { query: trimmed, preferences, id: ++nextId.current };
      worker.current.postMessage({ type: 'query', query: trimmed, requestId: nextId.current });
      timer.current = setTimeout(fallback, 30_000);
    } else answer(trimmed, preferences);
  };
  return (
    <Modal title="Your sneaker assistant" onClose={onClose} className="assistant-modal">
      <div className="assistant-mode">
        <span className="mode-dot" />
        <span>{mode === 'ai' ? 'On-device AI' : 'Local catalog matching'}</span>
        <span>No account. No API key.</span>
      </div>
      <div
        className="chat-messages"
        ref={list}
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.map((message, index) => (
          <div key={index} className={`chat-message ${message.role}`}>
            {message.role === 'assistant' && (
              <span className="chat-avatar">
                <Sparkles size={15} />
              </span>
            )}
            <div>
              <p>{message.text}</p>
              {message.recommendations?.map(({ product, reason }) => (
                <Link
                  to={`/products/${product.id}`}
                  onClick={onClose}
                  className="chat-product"
                  key={product.id}
                >
                  <ProductImage product={product} />
                  <div>
                    <strong>{product.name}</strong>
                    <span>
                      {money(product.price)} · {product.colorway}
                    </span>
                    <small>{reason}</small>
                  </div>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
              {message.mode && (
                <span className="chat-source">{message.mode} · catalog-backed results</span>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <p className="thinking" role="status">
            Finding your kind of pair…
          </p>
        )}
      </div>
      {messages.length === 1 && (
        <div className="chat-prompts">
          {['Everyday sneakers under $125', 'Comfort for walking', 'Jordan in size 10'].map(
            (prompt) => (
              <button className="chip" key={prompt} onClick={() => send(prompt)}>
                {prompt}
                <ArrowUpRight size={12} />
              </button>
            ),
          )}
        </div>
      )}
      {Object.keys(preferences).length > 0 && (
        <div className="assistant-preferences">
          <span>
            Preferences:{' '}
            {Object.entries(preferences)
              .map(([key, value]) =>
                key === 'budget'
                  ? `up to ${money(Number(value))}`
                  : key === 'minBudget'
                    ? `from ${money(Number(value))}`
                    : key === 'size'
                      ? `US ${value}`
                      : value,
              )
              .join(' · ')}
          </span>
          <button
            className="icon-button"
            aria-label="Reset conversation"
            disabled={busy}
            onClick={() => {
              setPreferences({});
              setMessages([FIRST_MESSAGE]);
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      )}
      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          send(query);
        }}
      >
        <input
          aria-label="Message the sneaker assistant"
          placeholder="A white pair under $150, size 9…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={300}
          disabled={busy}
        />
        <button className="send-button" aria-label="Send message" disabled={!query.trim() || busy}>
          <ArrowUp size={20} />
        </button>
      </form>
      <details className="ai-options">
        <summary>Free AI mode & privacy</summary>
        <p>
          Optional semantic AI understands the meaning of your request. It downloads an open model
          and runtime (roughly 50–100 MB) from Hugging Face and its CDN, then runs in your browser.
          Your messages aren’t sent to an AI service. Answers use catalog facts, not generated
          product claims.
        </p>
        {mode === 'local' && (
          <button className="button button-dark" onClick={enableAI}>
            <Sparkles size={15} /> Enable on-device AI
          </button>
        )}
        {mode === 'loading' && (
          <button
            className="button button-outline"
            onClick={() => {
              worker.current?.terminate();
              worker.current = null;
              clearTimeout(timer.current);
              setMode('local');
              setStatus('Download stopped. Local matching is ready.');
            }}
          >
            Cancel model download
          </button>
        )}
        <p className="small" role="status">
          {status}
        </p>
      </details>
    </Modal>
  );
}
