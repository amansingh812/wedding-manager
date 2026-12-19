"use client";

import { useState } from "react";
import CoupleDashboard from "./CoupleDashboard";
import LiveDemoPhone from "./LiveDemoPhone";

/** Switch between what a guest sees and what the couple sees. */
export default function DemoViews() {
  const [view, setView] = useState<"guest" | "couple">("guest");
  return (
    <div className="s-views">
      <div className="s-filters" role="group" aria-label="Demo view">
        <button type="button" className="s-chip" aria-pressed={view === "guest"} onClick={() => setView("guest")}>
          What a guest sees
        </button>
        <button type="button" className="s-chip" aria-pressed={view === "couple"} onClick={() => setView("couple")}>
          What you see
        </button>
      </div>
      <div className="s-views-body">
        {view === "guest" ? (
          <LiveDemoPhone themeId="divine-love" themeName="Divine Love" caption="The Sharma Parivar's invitation · tap the seal" />
        ) : (
          <CoupleDashboard />
        )}
        <div className="s-views-text">
          {view === "guest" ? (
            <>
              <h3>Each family opens their own invitation</h3>
              <p>
                Their name is on the envelope. They break the seal, the doors open, Ganesh blesses the day, and your names write themselves in gold.
                Then every ceremony, the venue and a countdown.
              </p>
            </>
          ) : (
            <>
              <h3>You see who has opened it</h3>
              <p>
                Family by family, as it happens, for each ceremony. Resend to anyone who hasn&apos;t opened it with one tap, and keep your wedding
                budget in the same place.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
