"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const PLATFORMS = [
  { value: "tiktok", label: "TikTok" },
  { value: "instagram_reels", label: "Instagram Reels" },
  { value: "youtube_shorts", label: "YouTube Shorts" },
  { value: "youtube_long", label: "YouTube (long-form)" },
  { value: "linkedin", label: "LinkedIn video" },
];

const STYLES = ["talking head", "voiceover + b-roll", "tutorial", "storytime", "product demo"];

type Scene = {
  timestamp: string;
  visual_direction: string;
  voiceover_or_dialogue: string;
  on_screen_text: string;
};

type Result = {
  hook: string;
  scenes: Scene[];
  cta: string;
  estimated_duration_seconds: number;
};

export default function ScriptWriterPage() {
  const [platform, setPlatform] = useState("tiktok");
  const [topic, setTopic] = useState("");
  const [targetLength, setTargetLength] = useState(30);
  const [style, setStyle] = useState("talking head");
  const [keyPoints, setKeyPoints] = useState("");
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
        `${process.env.NEXT_PUBLIC_API_URL}/agents/script-writer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            platform,
            topic,
            target_length_seconds: targetLength,
            style,
            key_points: keyPoints
              .split("\n")
              .map((p) => p.trim())
              .filter(Boolean),
          }),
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
      <h1 className="font-display text-2xl">Script Writer AI</h1>
      <p className="mt-2 text-paper/60">
        Turns a topic into a scene-by-scene shot list — hook, visual
        direction, voiceover, on-screen text, and CTA — ready to hand to an
        editor or shoot yourself.
      </p>

      <div className="mt-8 rounded-2xl bg-paper p-6 text-ink">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="mt-4 block text-sm font-medium">What's the video about?</label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={2}
          placeholder="e.g. 3 mistakes people make when repotting houseplants"
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <label className="mt-4 block text-sm font-medium">
          Target length (seconds): {targetLength}
        </label>
        <input
          type="range"
          min={10}
          max={600}
          step={5}
          value={targetLength}
          onChange={(e) => setTargetLength(Number(e.target.value))}
          className="mt-1 w-full"
        />

        <label className="mt-4 block text-sm font-medium">
          Key points to cover (optional, one per line)
        </label>
        <textarea
          value={keyPoints}
          onChange={(e) => setKeyPoints(e.target.value)}
          rows={3}
          placeholder={"Water less than you think\nCheck for root rot\nSize up the pot gradually"}
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className="mt-5 rounded-full bg-signal px-5 py-2.5 font-medium text-paper disabled:opacity-50"
        >
          {loading ? "Writing…" : "Generate script"}
        </button>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-6 space-y-4 border-t border-ink/10 pt-5">
            <div>
              <span className="text-xs font-medium uppercase text-ink/40">Hook</span>
              <p className="mt-1 font-display text-lg">{result.hook}</p>
            </div>

            <div className="space-y-3">
              {result.scenes.map((scene, i) => (
                <div key={i} className="rounded-xl border border-ink/10 p-4">
                  <span className="font-mono text-xs text-ink/40">{scene.timestamp}</span>
                  <p className="mt-1 text-sm">
                    <span className="font-medium">Visual: </span>
                    {scene.visual_direction}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="font-medium">Line: </span>
                    {scene.voiceover_or_dialogue}
                  </p>
                  {scene.on_screen_text && (
                    <p className="mt-1 text-sm text-signal">
                      On-screen text: “{scene.on_screen_text}”
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div>
              <span className="text-xs font-medium uppercase text-ink/40">Call to action</span>
              <p className="mt-1">{result.cta}</p>
            </div>

            <p className="text-xs text-ink/40">
              Estimated duration: ~{Math.round(result.estimated_duration_seconds)}s
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
