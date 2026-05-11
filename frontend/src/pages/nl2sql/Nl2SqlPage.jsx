import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal,
  Database,
  Send,
  Shuffle,
  Copy,
  Check,
  Wifi,
  WifiOff,
  Loader2,
  BookOpen,
} from 'lucide-react';
import {
  fetchHealth,
  fetchRandomExample as apiGetExample,
  predictSql,
} from '../../api/client';

function ConnectionBadge({ status, modelLoaded }) {
  const config = {
    ok: {
      icon: Wifi,
      label: 'API connected',
      sub: modelLoaded ? 'Model ready' : 'Model unavailable',
      className: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200',
      dot: 'bg-emerald-400',
    },
    down: {
      icon: WifiOff,
      label: 'API offline',
      sub: 'Start backend: python app.py',
      className: 'border-red-500/25 bg-red-500/10 text-red-200',
      dot: 'bg-red-400',
    },
    checking: {
      icon: Loader2,
      label: 'Checking…',
      sub: 'Reaching server',
      className: 'border-amber-500/25 bg-amber-500/10 text-amber-100',
      dot: 'bg-amber-400 animate-pulse',
    },
  };
  const c = config[status] || config.checking;
  const Icon = c.icon;
  return (
    <div
      className={`flex items-center gap-2.5 rounded-full border px-3 py-1.5 text-xs ${c.className}`}
      title="Backend health from /health"
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${c.dot}`} />
      <Icon className={`h-3.5 w-3.5 shrink-0 ${status === 'checking' ? 'animate-spin' : ''}`} />
      <span className="font-medium">{c.label}</span>
      <span className="hidden text-white/50 sm:inline">·</span>
      <span className="hidden text-white/60 sm:inline">{c.sub}</span>
    </div>
  );
}

const Header = ({ status, modelLoaded }) => (
  <header className="glass-header sticky top-0 z-20 w-full">
    <div className="mx-auto flex max-w-4xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 ring-1 ring-indigo-500/25">
          <Database className="h-5 w-5 text-indigo-300" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            <span className="gradient-text">NL2SQL</span>
            <span className="ml-2 inline rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
              Spider
            </span>
          </h1>
          <p className="text-xs text-zinc-500">Natural language → SQL · benchmark data</p>
        </div>
      </div>
      <ConnectionBadge status={status} modelLoaded={modelLoaded} />
    </div>
  </header>
);

function SqlOutput({ sql, loading }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    if (!sql) return;
    navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="panel flex h-44 w-full items-center justify-center rounded-2xl">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-zinc-400">Generating SQL…</p>
        </div>
      </div>
    );
  }

  if (!sql) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="group relative">
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-indigo-500/40 via-violet-500/30 to-fuchsia-500/25 opacity-40 blur transition group-hover:opacity-60" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c12]">
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.03] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-zinc-500" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Generated SQL
            </span>
          </div>
          <button
            type="button"
            onClick={copyToClipboard}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            title="Copy"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <div className="max-h-[min(360px,50vh)] overflow-auto p-5">
          <code className="font-mono-ui block text-left text-sm leading-relaxed text-indigo-200/95">{sql}</code>
        </div>
      </div>
    </motion.div>
  );
}

function GoldSqlPanel({ sql }) {
  const [open, setOpen] = useState(true);
  if (!sql) return null;
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm text-zinc-400 transition hover:bg-white/[0.03] hover:text-zinc-300"
      >
        <span className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-400/80" />
          Reference SQL (Spider gold)
        </span>
        <span className="text-xs text-zinc-600">{open ? 'Hide' : 'Show'}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/[0.06]"
          >
            <pre className="font-mono-ui max-h-40 overflow-auto p-4 text-left text-xs leading-relaxed text-zinc-500">
              {sql}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Nl2SqlPage() {
  const [input, setInput] = useState('');
  const [sql, setSql] = useState('');
  const [goldSql, setGoldSql] = useState('');
  const [dbId, setDbId] = useState('');
  const [loading, setLoading] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connStatus, setConnStatus] = useState('checking');
  const [modelLoaded, setModelLoaded] = useState(false);

  const checkHealth = useCallback(async () => {
    setConnStatus('checking');
    try {
      const data = await fetchHealth();
      setConnStatus('ok');
      setModelLoaded(!!data.model_loaded);
    } catch {
      setConnStatus('down');
      setModelLoaded(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const id = setInterval(checkHealth, 30000);
    return () => clearInterval(id);
  }, [checkHealth]);

  const handleRandomExample = async () => {
    setRandomLoading(true);
    setError(null);
    try {
      const data = await apiGetExample();
      if (data.error) {
        setError(data.error);
        return;
      }
      setInput(data.question || '');
      setGoldSql(data.sql || '');
      setDbId(data.db_id || '');
      setSql('');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Failed to load example.';
      setError(typeof msg === 'string' ? msg : 'Failed to fetch example. Is the backend running on port 5000?');
    } finally {
      setRandomLoading(false);
    }
  };

  const generateSql = useCallback(async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await predictSql(input.trim(), dbId || undefined);
      setSql(data.sql ?? '');
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Request failed.';
      setError(typeof msg === 'string' ? msg : 'Failed to generate SQL. Check the API connection.');
    } finally {
      setLoading(false);
    }
  }, [input, dbId]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!loading && input.trim()) void generateSql();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loading, input, generateSql]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header status={connStatus} modelLoaded={modelLoaded} />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-5 py-10 pb-24">
        <section className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Ask your database
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Questions in plain English → SQL aligned with Spider schema context when a{' '}
            <code className="font-mono-ui rounded bg-white/5 px-1.5 py-0.5 text-sm text-indigo-200">db_id</code>{' '}
            is set.
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-600/20 via-violet-600/15 to-fuchsia-600/20 blur-md" />
            <div className="panel relative flex flex-col gap-3 rounded-2xl p-1">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Example: How many singers are there?"
                rows={5}
                className="w-full resize-none rounded-xl bg-transparent px-4 py-4 text-base text-zinc-100 outline-none placeholder:text-zinc-600"
              />
              <div className="flex flex-col gap-3 border-t border-white/[0.06] px-3 pb-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRandomExample}
                    disabled={randomLoading || connStatus !== 'ok'}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Shuffle className={`h-4 w-4 ${randomLoading ? 'animate-spin' : ''}`} />
                    {randomLoading ? 'Loading…' : 'Random Spider example'}
                  </button>
                  {dbId ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-200"
                      title="Sent with /predict for schema-aware generation"
                    >
                      <Database className="h-3.5 w-3.5 opacity-80" />
                      {dbId}
                    </span>
                  ) : null}
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={generateSql}
                  disabled={loading || !input.trim() || connStatus !== 'ok'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                  {loading ? 'Generating…' : 'Generate SQL'}
                </motion.button>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-zinc-600">
            Tip: <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono-ui">Ctrl</kbd>{' '}
            +{' '}
            <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono-ui">Enter</kbd>{' '}
            to generate
          </p>
        </section>

        {goldSql ? <GoldSqlPanel sql={goldSql} /> : null}

        <AnimatePresence>
          {(sql || loading) && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <SqlOutput sql={sql} loading={loading} />
            </motion.section>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              role="alert"
              className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-center text-sm text-red-100"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-zinc-600">
        Spider benchmark · Flask API ·{' '}
        <code className="font-mono-ui text-zinc-500">/health</code>,{' '}
        <code className="font-mono-ui text-zinc-500">/get_example</code>,{' '}
        <code className="font-mono-ui text-zinc-500">/predict</code>
      </footer>
    </div>
  );
}

