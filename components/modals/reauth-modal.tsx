"use client";

import { LoginWithChatGPT } from "@opencoredev/loginwithchatgpt-react";

interface ReauthModalProps {
  onResumed: () => void;
  onExitHome: () => void;
}

export function ReauthModal({ onResumed, onExitHome }: ReauthModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reauth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D6D1C7] bg-[#F7F5F0] p-6 shadow-xl">
        <span className="inline-block rounded-full border border-[#B91C1C]/30 bg-[#FEE2E2] px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-[#991B1B]">
          Session Expired
        </span>

        <h2 id="reauth-title" className="mt-3 font-serif text-3xl text-[#18181B]">
          Sign Back In to Resume
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
          Your ChatGPT session expired mid-game. Your exact board position, move
          history, and match settings are safely preserved in this browser.
        </p>

        <div className="mt-5 flex justify-center rounded-xl border border-[#D6D1C7] bg-[#EFECE6] p-3">
          <LoginWithChatGPT onAuthenticated={onResumed} />
        </div>

        <button
          type="button"
          onClick={onExitHome}
          className="mt-4 w-full rounded-lg border border-[#D6D1C7] bg-[#FAF8F4] py-2 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#EFECE6]"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
}
