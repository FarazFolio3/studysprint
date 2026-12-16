"use client";

import { useEffect, useRef } from "react";

type FlipCardProps = {
  front: string;
  back: string;
  revealed: boolean;
  onReveal: () => void;
  // Moves focus to the question when the card appears, so keyboard and
  // screen-reader users land on each new card.
  focusOnMount: boolean;
};

const face =
  "col-start-1 row-start-1 flex min-h-64 flex-col gap-4 rounded-[20px] border border-line bg-card p-6 backface-hidden sm:min-h-80 sm:p-8";

// The question on one side and the answer on the other. Tapping the card (a
// real button) or the Show answer button turns it over; once turned over it is
// no longer clickable. Remount it with a new key for each card so it starts
// face up without animating back.
export function FlipCard({ front, back, revealed, onReveal, focusOnMount }: FlipCardProps) {
  const frontRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusOnMount) frontRef.current?.focus();
  }, [focusOnMount]);

  useEffect(() => {
    if (revealed) answerRef.current?.focus();
  }, [revealed]);

  return (
    <div className="perspective-[1600px]">
      <div
        className={`grid shadow-[0_1px_0_var(--color-line),0_18px_36px_-18px_rgb(29_34_51/0.35)] transition-transform duration-500 ease-out transform-3d motion-reduce:transition-none rounded-[20px] ${
          revealed ? "rotate-y-180" : ""
        }`}
      >
        <button
          ref={frontRef}
          type="button"
          onClick={onReveal}
          inert={revealed}
          className={`${face} text-left hover:border-accent`}
        >
          <span className="border-b-2 border-accent pb-2 text-sm font-semibold text-muted">
            Question
          </span>
          <span className="flex flex-1 items-center justify-center text-center text-[clamp(1.5rem,6vw,2rem)] leading-snug font-bold wrap-anywhere">
            {front}
          </span>
          <span className="text-center text-sm text-muted">Tap the card to show the answer</span>
        </button>
        <div
          ref={answerRef}
          tabIndex={-1}
          role="group"
          aria-label="Answer"
          inert={!revealed}
          className={`${face} rotate-y-180 outline-none`}
        >
          <span className="border-b-2 border-accent pb-2 text-sm font-semibold text-accent">
            Answer
          </span>
          {revealed && (
            <>
              <p className="text-center text-muted wrap-anywhere">{front}</p>
              <p className="flex flex-1 items-center justify-center text-center text-[clamp(1.375rem,5vw,1.75rem)] leading-snug font-bold wrap-anywhere">
                {back}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
