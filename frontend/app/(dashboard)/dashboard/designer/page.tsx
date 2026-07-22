"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const PLATFORMS = [
  "instagram", "tiktok", "facebook", "youtube",
  "linkedin", "twitter", "pinterest", "threads",
];

const POST_TYPES = ["feed_post", "story", "carousel", "thumbnail"];

const STYLES = [
  "clean modern minimalist",
  "bold and colorful",
  "photorealistic product shot",
  "hand-drawn illustration",
  "retro/vintage",
];

type Image = { prompt: string; alt_text: string; image_url: string };
type Result = { platform: string; post_type: string; images: Image[] };

export default function DesignerPage() {
  const [platform, setPlatform] = useState("instagram");
  const [postType, setPostType] = useState("feed_post");
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [numImages, setNumImages] = useState(1);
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/agents/designer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          platform,
          post_type: postType,
          topic,
          style,
          num_images: postType === "carousel" ? numImages : 1,
        }),
      });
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
      <h1 className="font-display text-2xl">Designer AI</h1>
      <p className="mt-2 text-paper/60">
        Writes an engineered image prompt from your idea, then renders it
        with Flux. Sized automatically to fit the platform and post type.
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
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Post type</label>
            <select
              value={postType}
              onChange={(e) => setPostType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
            >
              {POST_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace("_", " ")}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="mt-4 block text-sm font-medium">What should the graphic show?</label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={2}
          placeholder="e.g. Launch graphic for a lavender candle, cozy autumn feel"
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        />

        <label className="mt-4 block text-sm font-medium">Style</label>
        <select
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2"
        >
          {STYLES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {postType === "carousel" && (
          <>
            <label className="mt-4 block text-sm font-medium">
              Number of slides: {numImages}
            </label>
            <input
              type="range"
              min={2}
              max={8}
              value={numImages}
              onChange={(e) => setNumImages(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className="mt-5 rounded-full bg-signal px-5 py-2.5 font-medium text-paper disabled:opacity-50"
        >
          {loading ? "Designing…" : "Generate design"}
        </button>
        <p className="mt-2 text-xs text-ink/40">
          Image rendering can take 15-30 seconds per image.
        </p>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-6 border-t border-ink/10 pt-5">
            <div className={`grid gap-4 ${result.images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {result.images.map((img, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-ink/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.image_url} alt={img.alt_text} className="w-full object-cover" />
                  <p className="p-3 text-xs text-ink/60">{img.alt_text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
