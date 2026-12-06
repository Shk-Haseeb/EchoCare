"use client";

import { useState } from "react";
import { useDictation } from "@/lib/speech";

const EXAMPLES = [
  "Mum took her morning pills except the amlodipine, she said it makes her ankles swell. BP 148 over 92.",
  "He seemed really confused after his nap, didn't know where he was for about ten minutes. Didn't want dinner.",
  "Good day. Walked to the end of the road and back, took all his meds, blood sugar 112.",
];

export function Recorder({ onSave }: { onSave: (transcript: string) => Promise<void> }) {
  const { supported, listening, finalText, setFinalText, interim, error, start, stop } = useDictation();
  const [saving, setSaving] = useState(false);

  const text = interim ? `${finalText} ${interim}`.trim() : finalText;

  async function save() {
    if (!finalText.trim()) return;
    stop();
    setSaving(true);
    try {
      await onSave(finalText.trim());
      setFinalText("");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={listening ? stop : start}
          disabled={!supported || saving}
          aria-label={listening ? "Stop recording" : "Start recording"}
          className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white transition ${
            listening ? "bg-rose-500 hover:bg-rose-600" : "bg-teal-700 hover:bg-teal-800"
          } disabled:cursor-not-allowed disabled:bg-stone-300`}
        >
          {listening && <span className="absolute inset-0 animate-ping rounded-full bg-rose-400 opacity-40" />}
          {listening ? <StopIcon /> : <MicIcon />}
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-stone-900">
            {listening ? "Listening..." : "How's the day going?"}
          </h2>
          <p className="text-sm text-stone-500">
            {supported
              ? "Tap the mic and talk like you'd text a sibling: meds, meals, mood, anything odd."
              : "Voice input isn't available in this browser, so type the note instead."}
          </p>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setFinalText(e.target.value)}
        readOnly={listening}
        rows={4}
        placeholder="Your note shows up here as you speak. You can edit it before saving."
        className="mt-4 w-full resize-none rounded-xl border border-stone-200 bg-stone-50 p-3 text-[15px] leading-relaxed text-stone-800 outline-none placeholder:text-stone-400 focus:border-teal-600 focus:bg-white"
      />

      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {!text &&
            EXAMPLES.map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setFinalText(ex)}
                className="rounded-full border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:border-teal-600 hover:text-teal-700"
              >
                Try example {i + 1}
              </button>
            ))}
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!finalText.trim() || saving}
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {saving ? "Reading note..." : "Save note"}
        </button>
      </div>
    </section>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="relative h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}
