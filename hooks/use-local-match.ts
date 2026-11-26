"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearAllMatchStorage,
  clearPersistedGameState,
  loadBooleanPref,
  loadMatchConfig,
  loadPersistedGameState,
  saveBooleanPref,
  saveMatchConfig,
  savePersistedGameState,
} from "@/lib/storage-helpers";
import type { MatchConfig, PersistedGameState } from "@/types/chess";

export function useLocalMatch() {
  const [hydrated, setHydrated] = useState(false);
  const [matchConfig, setMatchConfig] = useState<MatchConfig | null>(null);
  const [savedGame, setSavedGame] = useState<PersistedGameState | null>(null);
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    setMatchConfig(loadMatchConfig());
    setSavedGame(loadPersistedGameState());
    setSoundMuted(loadBooleanPref("soundMuted", false));
    setHydrated(true);
  }, []);

  const persistConfig = useCallback((config: MatchConfig) => {
    saveMatchConfig(config);
    setMatchConfig(config);
  }, []);

  const persistGame = useCallback((state: PersistedGameState) => {
    savePersistedGameState(state);
    setSavedGame(state);
  }, []);

  const resetGameOnly = useCallback(() => {
    clearPersistedGameState();
    setSavedGame(null);
  }, []);

  const resetMatchAll = useCallback(() => {
    clearAllMatchStorage();
    setMatchConfig(null);
    setSavedGame(null);
  }, []);

  const toggleSoundMuted = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveBooleanPref("soundMuted", next);
      return next;
    });
  }, []);

  return {
    hydrated,
    matchConfig,
    savedGame,
    soundMuted,
    persistConfig,
    persistGame,
    resetGameOnly,
    resetMatchAll,
    toggleSoundMuted,
  };
}
