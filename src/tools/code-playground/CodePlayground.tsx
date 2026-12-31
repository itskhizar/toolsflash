import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, Monitor, Play, RotateCcw, Smartphone, Tablet, Terminal } from 'lucide-react';
import { downloadBlob, formatBytes } from '@/lib/download';
import {
  buildSandboxedPreviewDoc,
  buildStandaloneHtml,
  computePlaygroundStats,
  PLAYGROUND_TEMPLATES,
} from './logic';

type EditorTab = 'html' | 'css' | 'js';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';

interface ConsoleEntry {
  id: number;
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
}

export const CodePlayground: React.FC = () => {
  const channelId = useId();
  const initial = PLAYGROUND_TEMPLATES[0];
  const [templateId, setTemplateId] = useState(initial.id);
  const [activeTab, setActiveTab] = useState<EditorTab>('html');
  const [html, setHtml] = useState(initial.html);
  const [css, setCss] = useState(initial.css);
  const [js, setJs] = useState(initial.js);
  const [autoRun, setAutoRun] = useState(true);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [runVersion, setRunVersion] = useState(1);
  const [applied, setApplied] = useState({ html: initial.html, css: initial.css, js: initial.js });
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [copied, setCopied] = useState(false);

  // Debounced auto-run when autoRun is enabled
  useEffect(() => {
    if (!autoRun) return;
    const timer = window.setTimeout(() => {
      setLogs([]);
      setApplied({ html, css, js });
      setRunVersion((v) => v + 1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [html, css, js, autoRun]);

  // Listen to safe postMessage console output from sandboxed iframe
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || typeof data !== 'object' || data.tfPlayground !== channelId) return;
      const level = (['log', 'info', 'warn', 'error'].includes(data.level)
        ? data.level
        : 'log') as ConsoleEntry['level'];
      setLogs((prev) => [
        ...prev.slice(-49),
        { id: Date.now() + Math.random(), level, text: String(data.text || '') },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [channelId]);

  const srcDoc = useMemo(
    () => buildSandboxedPreviewDoc(applied.html, applied.css, applied.js, channelId),
    [applied, channelId]
  );

  const stats = useMemo(() => computePlaygroundStats(html, css, js), [html, css, js]);

  const handleRunManual = () => {
    setLogs([]);
    setApplied({ html, css, js });
    setRunVersion((v) => v + 1);
  };

  const handleTemplateSelect = (id: string) => {
    const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateId(tpl.id);
    setHtml(tpl.html);
    setCss(tpl.css);
    setJs(tpl.js);
    setLogs([]);
    setApplied({ html: tpl.html, css: tpl.css, js: tpl.js });
    setRunVersion((v) => v + 1);
  };

  const handleCopyStandalone = async () => {
    const full = buildStandaloneHtml(html, css, js);
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadHtml = () => {
    const full = buildStandaloneHtml(html, css, js);
    downloadBlob(new Blob([full], { type: 'text/html;charset=utf-8' }), 'toolsflash-playground.html');
    try {
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: 'tool_conversion', tool_slug: 'code-playground', format: 'html' });
    } catch {
      // Ignore analytics error
    }
  };

  const previewWidthClass =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="pg-template" className="text-xs font-semibold text-slate-700">
            Starter:
          </label>
          <select
            id="pg-template"
            value={templateId}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            {PLAYGROUND_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
            <input
              id="pg-autorun"
              type="checkbox"
              checked={autoRun}
              onChange={(e) => setAutoRun(e.target.checked)}
              className="accent-primary"
            />
            Auto-run
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRunManual}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run
          </button>
          <button
            type="button"
            onClick={handleCopyStandalone}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied HTML' : 'Copy HTML'}
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export .html
          </button>
          <button
            type="button"
            onClick={() => handleTemplateSelect(templateId)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-400"
            title="Reset template"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Code Editor + Sandboxed Live Preview */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: Tabbed HTML / CSS / JS Editor */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2">
            <div className="flex items-center gap-1" role="tablist" aria-label="Code editor files">
              {(
                [
                  { id: 'html', label: 'index.html', bytes: stats.htmlBytes },
                  { id: 'css', label: 'styles.css', bytes: stats.cssBytes },
                  { id: 'js', label: 'script.js', bytes: stats.jsBytes },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              {formatBytes(stats.totalBytes)} · {stats.lines}L
            </span>
          </div>

          <div className="p-0">
            <label htmlFor="pg-code-editor" className="sr-only">
              {activeTab.toUpperCase()} code editor
            </label>
            <textarea
              id="pg-code-editor"
              spellCheck={false}
              value={activeTab === 'html' ? html : activeTab === 'css' ? css : js}
              onChange={(e) => {
                const v = e.target.value;
                if (activeTab === 'html') setHtml(v);
                else if (activeTab === 'css') setCss(v);
                else setJs(v);
              }}
              rows={15}
              className="h-[360px] w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none sm:text-[13px]"
            />
          </div>
        </div>

        {/* Right: Sandboxed Preview + Viewport Toggle */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-xs font-bold text-slate-700">
              Sandboxed Live Preview <span className="font-normal text-emerald-700">(isolated iframe)</span>
            </span>
            <div className="flex items-center gap-1" role="group" aria-label="Preview viewport width">
              {(
                [
                  { id: 'desktop', label: 'Desktop', Icon: Monitor },
                  { id: 'tablet', label: 'Tablet', Icon: Tablet },
                  { id: 'mobile', label: 'Mobile', Icon: Smartphone },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  aria-pressed={viewport === id}
                  title={label}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    viewport === id
                      ? 'bg-primary text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 justify-center bg-slate-100/70 p-2">
            <iframe
              key={runVersion}
              title="Sandboxed HTML CSS JS Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className={`h-[344px] rounded-lg border border-slate-200 bg-white shadow-xs transition-all ${previewWidthClass}`}
            />
          </div>
        </div>
      </div>

      {/* Local Console Output Drawer */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-slate-200">
        <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Sandbox Console ({logs.length})
          </span>
          <button
            type="button"
            onClick={() => setLogs([])}
            className="cursor-pointer text-[11px] font-semibold text-slate-400 hover:text-white"
          >
            Clear
          </button>
        </div>
        <div className="max-h-36 overflow-y-auto p-3 font-mono text-xs space-y-1">
          {logs.length === 0 ? (
            <p className="text-slate-500">Console output from console.log(), warnings, and runtime errors appears here.</p>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className={
                  entry.level === 'error'
                    ? 'text-rose-400'
                    : entry.level === 'warn'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }
              >
                <span className="mr-2 uppercase opacity-60">[{entry.level}]</span>
                <span>{entry.text}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CodePlayground;
