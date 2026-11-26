"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SidePicker } from "@/components/modals/side-picker";
import {
  clearPersistedGameState,
  saveMatchConfig,
} from "@/lib/storage-helpers";
import type { SideColor } from "@/types/chess";
import { effortLabels, type Effort, type ModelVariants } from "@/lib/model-effort";

interface MatchSetupModalProps {
  open: boolean;
  onClose: () => void;
}

export function MatchSetupModal({ open, onClose }: MatchSetupModalProps) {
  const router = useRouter();
  const [models, setModels] = useState<string[]>([]);
  const [variants, setVariants] = useState<Record<string, ModelVariants>>({});
  const [effort, setEffort] = useState<Effort>();
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [playerColor, setPlayerColor] = useState<SideColor>("w");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);

    setModels([]);
    setSelectedModel("");
    setSearch("");
    const controller = new AbortController();
    fetch("/api/chatgpt/models", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) throw new Error("Your ChatGPT session expired. Sign out and sign in again.");
        if (!response.ok) throw new Error("Could not load your account’s models. Please retry.");
        const { models: list, variants: capabilities = {} } = await response.json();
        if (!Array.isArray(list) || !list.every((id) => typeof id === "string" && id.trim())) {
          throw new Error("The model list was not recognized. Please retry.");
        }
        const opponents = list.filter((id) => id !== "codex-auto-review");
        if (!opponents.length) throw new Error("Codex returned no chess opponents for this account. Check your account’s model list in Codex, then retry.");
        if (!active) return;
        setModels(opponents);
        setSelectedModel(opponents[0]);
        setVariants(capabilities);
        setEffort(capabilities[opponents[0]]?.preferred);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load your models.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [open, attempt]);

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return models;
    return models.filter((slug) => slug.toLowerCase().includes(q));
  }, [models, search]);

  if (!open) return null;

  const handleStart = () => {
    if (!selectedModel) return;
    clearPersistedGameState();
    saveMatchConfig({
      model: selectedModel,
      effort,
      playerColor,
      startedAt: new Date().toISOString(),
    });
    onClose();
    router.push("/play");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/45 p-4"
    >
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-[#D6D1C7] bg-[#F7F5F0] p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 id="match-setup-title" className="font-serif text-3xl text-[#18181B]">
              Configure Match
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              Choose a model available through Codex on your ChatGPT account, then pick your side.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close match setup"
            className="rounded-lg border border-[#D6D1C7] bg-[#EFECE6] px-2.5 py-1 text-xs font-medium text-[#57534E] hover:bg-[#E5E0D8]"
          >
            Esc
          </button>
        </div>

        <div className="mt-5">
          <label
            htmlFor="model-search"
            className="text-xs font-semibold uppercase tracking-wider text-[#57534E]"
          >
            AI Opponent Model ({models.length})
          </label>

          {models.length > 6 && (
            <input
              id="model-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter models..."
              className="mt-2 w-full rounded-lg border border-[#D6D1C7] bg-[#FAF8F4] px-3 py-2 text-sm text-[#18181B] placeholder:text-[#78716C] focus:border-[#2D4F3E] focus:outline-none"
            />
          )}

          {loading ? (
            <div className="mt-2.5 space-y-2">
              <div className="h-10 animate-pulse rounded-lg bg-[#E5E0D8]" />
              <div className="h-10 animate-pulse rounded-lg bg-[#E5E0D8]" />
              <div className="h-10 animate-pulse rounded-lg bg-[#E5E0D8]" />
            </div>
          ) : error ? (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2] px-3 py-2 text-xs text-[#991B1B]"
            >
              {error}
              <button type="button" className="ml-2 underline" onClick={() => setAttempt((n) => n + 1)}>Retry</button>
            </p>
          ) : (
            <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-2">
              {filteredModels.length === 0 ? (
                <p className="px-2 py-3 text-center text-xs text-[#57534E]">
                  No matching models found.
                </p>
              ) : (
                filteredModels.map((slug) => {
                  const active = slug === selectedModel;
                  return (
                    <button
                      key={slug}
                      type="button"
                      aria-pressed={active}
                      onClick={() => { setSelectedModel(slug); setEffort(variants[slug]?.preferred); }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-mono text-xs transition-colors ${
                        active
                          ? "bg-[#2D4F3E] text-[#FAF8F4]"
                          : "bg-[#F7F5F0] text-[#18181B] hover:bg-[#E5E0D8]"
                      }`}
                    >
                      <span className="truncate">{slug}</span>
                      {active && <span className="text-[10px] uppercase">Selected</span>}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {selectedModel && (
          <label className="mt-4 block text-sm font-medium">
            Reasoning effort
            <select className="mt-1 block w-full rounded-lg border border-[#D6D1C7] p-2" value={effort ?? ""}
              disabled={!variants[selectedModel]?.levels?.length}
              onChange={(event) => setEffort(variants[selectedModel]?.levels.find((level) => level === event.target.value))}>
              {!variants[selectedModel]?.preferred && <option value="">Provider default</option>}
              {variants[selectedModel]?.levels?.map((level) => <option key={level} value={level}>{effortLabels[level]}</option>)}
            </select>
          </label>
        )}
        <SidePicker value={playerColor} onChange={setPlayerColor} />

        <button
          type="button"
          onClick={handleStart}
          disabled={!selectedModel || loading}
          className="mt-6 w-full rounded-xl bg-[#2D4F3E] py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#233E31] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Start Match
        </button>
      </div>
    </div>
  );
}
