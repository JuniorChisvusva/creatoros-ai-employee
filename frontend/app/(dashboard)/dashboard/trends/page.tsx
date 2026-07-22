"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const PLATFORMS = [
  "instagram", "tiktok", "facebook", "youtube",
  "linkedin", "twitter", "pinterest", "threads",
];

type Trend = {
  topic: string;
  why_its_trending: string;
  suggested_content_angle: string;
  source_url: string;
};

type Result = {
  generated_at: string;
  trends: Trend[];
  recommended_hashtags: string[];
  notes: string;
};

export default function TrendResearchPage() {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [region, setRegion] = useState("global");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function handleResearch() {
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
        `${process.env.NEXT_PUBLIC_API_URL}/agents/trend-research`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ niche, platform, region }),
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
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl">Trend Research AI</h1>
      <p className="mt-2 text-paper/60">
        Searches the live web for what's actually trending in your niche
        right now — every trend comes with a source link so you can verify
        it yourself before acting on it.
      </p>

      <div className="mt-8 rounded-2xl bg-paper p-6 text-ink">
        <label className="block text-sm font-medium">Your niche</label>
        <input
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="e.g. sustainable skincare, indie board games, home baking"
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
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
          </div>
          <div>
            <label className="block text-sm font-medium">Region</label>
            <input
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
            />
          </div>
        </div>

        <button
          onClick={handleResearch}
          disabled={loading || !niche}
          className="mt-5 rounded-full bg-signal px-5 py-2.5 font-medium text-paper disabled:opacity-50"
        >
          {loading ? "Researching…" : "Research trends"}
        </button>
        <p className="mt-2 text-xs text-ink/40">
          This runs live web searches, so it can take 10-20 seconds.
        </p>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-6 space-y-4 border-t border-ink/10 pt-5">
            {result.notes && (
              <p className="rounded-lg bg-badge/15 px-3 py-2 text-sm text-ink/80">
                {result.notes}
              </p>
            )}
            {result.trends.map((t, i) => (
              <div key={i} className="rounded-xl border border-ink/10 p-4">
                <h3 className="font-display text-base">{t.topic}</h3>
                <p className="mt-1 text-sm text-ink/70">{t.why_its_trending}</p>
                <p className="mt-2 text-sm">
                  <span className="font-medium">Angle for you: </span>
                  {t.suggested_content_angle}
                </p>
                <a
                  href={t.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs text-signal underline"
                >
                  Source
                </a>
              </div>
            ))}
            {result.recommended_hashtags.length > 0 && (
              <p className="text-signal">
                {result.recommended_hashtags.map((h) => `#${h}`).join(" ")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
