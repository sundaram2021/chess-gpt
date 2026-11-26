"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useChessGPTAuth } from "@/components/providers";
import { PlaySession } from "@/components/play/play-session";
import { useLocalMatch } from "@/hooks/use-local-match";
import { loadPersistedSession } from "@/lib/storage-helpers";

export function PlayArena() {
  const router = useRouter();
  const { isAuthenticated, isLoading, signOut } = useChessGPTAuth();
  const local = useLocalMatch();

  const handleAbortExit = useCallback(() => {
    local.resetMatchAll();
    router.replace("/");
  }, [local, router]);

  useEffect(() => {
    if (!local.hydrated || isLoading) return;
    const hasLocalSession = loadPersistedSession()?.authenticated === true;
    if (!local.matchConfig || (!isAuthenticated && !hasLocalSession)) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, local.hydrated, local.matchConfig, router]);

  if (!local.hydrated || isLoading || !local.matchConfig) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F7F5F0]">
        <div className="h-8 w-8 animate-pulse rounded-full bg-[#D6D1C7]" />
      </main>
    );
  }

  return (
    <PlaySession
      key={local.matchConfig.startedAt}
      config={local.matchConfig}
      initialGame={local.savedGame}
      soundMuted={local.soundMuted}
      onPersistGame={local.persistGame}
      onToggleSound={local.toggleSoundMuted}
      onAbortExit={handleAbortExit}
      onSignOut={signOut}
    />
  );
}
