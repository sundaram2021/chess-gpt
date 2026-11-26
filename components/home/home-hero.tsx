"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginWithChatGPT } from "@opencoredev/loginwithchatgpt-react";
import { useChessGPTAuth } from "@/components/providers";
import { ChessPiece } from "@/components/chess/chess-piece";
import { MatchSetupModal } from "@/components/modals/match-setup-modal";
import { loadMatchConfig } from "@/lib/storage-helpers";

export function HomeHero() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user, signOut } = useChessGPTAuth();
  const [setupOpen, setSetupOpen] = useState(false);
  const [hasSavedMatch, setHasSavedMatch] = useState(false);

  useEffect(() => {
    setHasSavedMatch(loadMatchConfig() !== null);
  }, [isAuthenticated, setupOpen]);

  return (
    <main className="flex h-dvh w-full flex-col justify-between overflow-hidden bg-[#F7F5F0] px-6 py-6 text-[#18181B] sm:px-10 sm:py-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6D1C7] bg-[#EFECE6] p-1">
            <ChessPiece type="n" color="b" />
          </div>
          <span className="font-serif text-2xl tracking-tight">ChessGPT</span>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="hidden text-xs text-[#57534E] sm:inline">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-lg border border-[#D6D1C7] bg-[#EFECE6] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#E5E0D8]"
            >
              Sign Out
            </button>
          </div>
        )}
      </header>

      <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-[#D6D1C7] bg-[#EFECE6] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#2D4F3E]">
          <span>CHATGPT-POWERED CHESS</span>
        </div>

        <h1 className="font-serif text-6xl leading-[0.98] tracking-tight text-[#18181B] sm:text-7xl">
          ChessGPT
        </h1>

        <p className="mt-5 max-w-lg text-base leading-relaxed text-[#57534E] sm:text-lg">
          Play a full tournament-grade game of chess against any OpenAI model
          available in your ChatGPT session.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {isLoading ? (
            <div className="h-11 w-52 animate-pulse rounded-lg bg-[#E5E0D8]" />
          ) : isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => setSetupOpen(true)}
                className="rounded-lg bg-[#2D4F3E] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#233E31]"
              >
                New Match
              </button>
              {hasSavedMatch && (
                <button
                  type="button"
                  onClick={() => router.push("/play")}
                  className="rounded-lg border border-[#D6D1C7] bg-[#EFECE6] px-5 py-3 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#E5E0D8]"
                >
                  Resume Match
                </button>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-2">
              <LoginWithChatGPT onAuthenticated={() => window.location.replace("/")} />
            </div>
          )}
        </div>

        <div
          aria-hidden="true"
          className="mt-10 grid grid-cols-6 gap-2 rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-3"
        >
          {(["r", "n", "b", "q", "k", "p"] as const).map((piece, idx) => (
            <div
              key={piece}
              className={`flex h-10 w-10 items-center justify-center rounded-md p-1 sm:h-11 sm:w-11 ${
                idx % 2 === 0 ? "bg-[#F7F5F0]" : "bg-[#5E7A69]"
              }`}
            >
              <ChessPiece type={piece} color={idx % 2 === 0 ? "b" : "w"} />
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between border-t border-[#E5E0D8] pt-4 text-xs text-[#57534E]">
        <span>No API key required · Session-scoped models</span>
        <span className="font-mono">d4 · Nf6 · c4</span>
      </footer>

      <MatchSetupModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </main>
  );
}
