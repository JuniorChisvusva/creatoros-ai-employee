"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const PLATFORMS = [
  "instagram", "tiktok", "facebook", "youtube",
  "linkedin", "twitter", "pinterest", "threads",
];

type Result = { caption: string; hashtags: string[]; alt_text: string };

export default function CaptionWriterPage() {
  const [platform, setPlatform] = useState("instagram");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("friendly and energetic");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setResult(null);

    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) {
      setError("You need to be logged in.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/agents/caption-writer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ platform, topic, tone, include_cta: true }),
        }
      );
      if (!res.ok) throw new Error(await res.text());
      setResult(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl">Caption Writer AI</h1>
      <p className="mt-2 text-paper/60">
        Describe the post, and this employee drafts the caption, hashtags,
        and alt text. Nothing gets scheduled until you approve it.
      </p>

      <div className="mt-8 rounded-2xl bg-paper p-6 text-ink">
        <label className="block text-sm font-medium">Platform</label>
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <label className="mt-4 block text-sm font-medium">What's the post about?</label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={3}
          placeholder="e.g. Behind-the-scenes of packing 50 orders for launch day"
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <label className="mt-4 block text-sm font-medium">Tone</label>
        <input
          value={tone}
          onChange={(e) => setTone(e.target.value)}
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className="mt-5 rounded-full bg-signal px-5 py-2.5 font-medium text-paper disabled:opacity-50"
        >
          {loading ? "Writing…" : "Generate caption"}
        </button>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-6 space-y-3 border-t border-ink/10 pt-5">
            <p className="whitespace-pre-wrap">{result.caption}</p>
            <p className="text-signal">{result.hashtags.map((h) => `#${h}`).join(" ")}</p>
            <p className="text-xs text-ink/50">Alt text: {result.alt_text}</p>
          </div>
        )}
      </div>
    </div>
  );
}
