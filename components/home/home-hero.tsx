"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginWithChatGPT } from "@opencoredev/loginwithchatgpt-react";
import { useChessGPTAuth } from "@/components/providers";
import { Brand } from "@/components/brand";
import { OpeningPreview } from "./opening-preview";
import { MatchSetupModal } from "@/components/modals/match-setup-modal";
import { loadMatchConfig } from "@/lib/storage-helpers";

export function HomeHero() {
  const router = useRouter();
  const help = useRef<HTMLDialogElement>(null);
  const { isAuthenticated, isLoading, user, signOut } = useChessGPTAuth();
  const [setupOpen, setSetupOpen] = useState(false);
  const [hasSavedMatch, setHasSavedMatch] = useState(false);

  useEffect(() => {
    setHasSavedMatch(loadMatchConfig() !== null);
  }, [isAuthenticated, setupOpen]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1280px] flex-col px-5 sm:px-10 lg:px-16">
      <header className="flex items-center justify-between border-b border-rule py-5 sm:py-6">
        <Brand />
        <div className="flex items-center gap-5 text-sm font-medium">
          <button aria-label="How to play" className="flex items-center gap-2 p-1 hover:text-pine" onClick={() => help.current?.showModal()}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
            </svg>
            <span className={isAuthenticated ? "hidden sm:inline" : ""}>How to play</span>
          </button>
          {isAuthenticated && (
            <button onClick={() => void signOut()} className="border-l border-rule pl-4 text-stone-600 hover:underline">
              Sign out
            </button>
          )}
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-10 py-10 lg:flex-row lg:justify-between lg:gap-8 lg:py-12">
        <div className="max-w-full text-center lg:max-w-[50%] lg:shrink-0 lg:text-left">
          <div className="mb-5 flex items-center justify-center gap-3 font-mono text-[11px] font-medium tracking-[0.14em] text-pine uppercase lg:justify-start">
            <span className="h-px w-8 bg-pine" />
            3D chess · Human vs. AI
          </div>
          <h1 className="font-serif text-[clamp(3.4rem,15vw,5rem)] leading-[0.98] tracking-[-0.035em] text-[#172720] lg:text-[clamp(4.6rem,7vw,6.3rem)]">
            Play chess<br />with <em className="text-pine">ChatGPT.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-[390px] text-base leading-relaxed text-stone-600 lg:mx-0 lg:text-lg">
            Pick an OpenAI opponent and play on a 3D board. Prefer a classic view? Switch to 2D anytime.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            {isLoading ? (
              <div className="h-14 w-64 animate-pulse rounded-xl bg-stone-200" />
            ) : isAuthenticated ? (
              <>
                <button onClick={() => setSetupOpen(true)} className="rounded-xl bg-pine px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#17392d]">
                  New match
                </button>
                {hasSavedMatch && (
                  <button onClick={() => router.push("/play")} className="rounded-xl border border-stone-300 px-6 py-4 text-sm font-semibold hover:border-pine">
                    Resume match
                  </button>
                )}
              </>
            ) : (
              <LoginWithChatGPT
                className="chess-login"
                label="Sign in with ChatGPT"
                consent={{ appName: "ChessGPT" }}
                onAuthenticated={() => window.location.replace("/")}
              />
            )}
          </div>
          <p className="mt-4 max-w-full break-all text-xs text-stone-600">
            {isAuthenticated ? user?.email : "Use your ChatGPT account. No API key needed."}
          </p>
        </div>
        <OpeningPreview />
      </section>

      <footer className="flex items-center justify-between border-t border-rule py-5 text-xs text-stone-600">
        <span>ChessGPT · Built with OpenAI</span>
        <a href="https://github.com/sundaram2021/chess-gpt" className="hover:underline">GitHub ↗</a>
      </footer>

      <dialog ref={help} aria-labelledby="help-title" className="m-auto max-w-[min(90vw,420px)] rounded-2xl bg-[#F7F5F0] p-7 backdrop:bg-black/40">
        <h2 id="help-title" className="font-serif text-4xl">How to play</h2>
        <ol className="my-6 list-decimal space-y-4 pl-5 text-sm leading-relaxed text-stone-700 marker:text-pine">
          <li>Sign in with ChatGPT and select New match.</li>
          <li>Choose a model from your account and pick a side. White moves first.</li>
          <li>Tap a piece to see legal moves, then tap its destination. You can also drag pieces on desktop.</li>
          <li>Close the tab to pause. Select Resume match in the same browser to continue.</li>
        </ol>
        <form method="dialog">
          <button className="w-full rounded-xl bg-pine py-3 text-sm font-semibold text-white">Got it</button>
        </form>
      </dialog>
      <MatchSetupModal open={setupOpen} onClose={() => setSetupOpen(false)} />
    </main>
  );
}
