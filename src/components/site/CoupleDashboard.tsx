"use client";

import { useEffect, useState } from "react";

/** A sample of the couple's dashboard: who opened their invitation, per ceremony, and the budget. Sample data only. */
const families = [
  { name: "Verma Parivar", city: "Jaipur", status: "opened", when: "just now" },
  { name: "Sharma Parivar", city: "Delhi", status: "opened", when: "12 min ago" },
  { name: "Iyer Family", city: "Chennai", status: "opened", when: "1 h ago" },
  { name: "Gupta Parivar", city: "Lucknow", status: "sent", when: "sent yesterday" },
  { name: "Mehta Family", city: "Ahmedabad", status: "opened", when: "3 h ago" },
  { name: "Khan Family", city: "Bhopal", status: "sent", when: "sent today" },
  { name: "Joshi Parivar", city: "Pune", status: "draft", when: "not sent yet" },
] as const;

const ceremonies = ["All ceremonies", "Haldi", "Mehendi", "Sangeet", "Wedding", "Reception"];

const budget = [
  { cat: "Venue", planned: 600000, spent: 450000 },
  { cat: "Catering", planned: 500000, spent: 200000 },
  { cat: "Decor", planned: 250000, spent: 180000 },
  { cat: "Outfits", planned: 300000, spent: 260000 },
];

export default function CoupleDashboard() {
  const [opened, setOpened] = useState(86);
  const [cer, setCer] = useState(ceremonies[0]);
  // A new family "opens" every few seconds, as it would on a real wedding week.
  useEffect(() => {
    const id = window.setInterval(() => setOpened((o) => (o < 97 ? o + 1 : 86)), 3500);
    return () => window.clearInterval(id);
  }, []);
  const total = 128;
  const notSent = 11;
  const notYet = total - notSent - opened;
  return (
    <div className="s-dash" aria-label="Sample couple dashboard">
      <div className="s-dash-head">
        <div>
          <b>Aarav &amp; Meera</b>
          <span>Guests &amp; invites · sample data</span>
        </div>
        <select aria-label="Ceremony" value={cer} onChange={(e) => setCer(e.target.value)}>
          {ceremonies.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="s-dash-stats">
        <div>
          <b>{opened}</b>
          <span>Opened</span>
        </div>
        <div>
          <b>{notYet}</b>
          <span>Not yet</span>
        </div>
        <div>
          <b>{notSent}</b>
          <span>Not sent</span>
        </div>
      </div>
      <div className="s-dash-bar" role="img" aria-label={`${opened} of ${total} families opened`}>
        <i style={{ width: `${(opened / total) * 100}%` }} />
        <i style={{ width: `${(notYet / total) * 100}%` }} />
      </div>
      <ul className="s-dash-list">
        {families.map((f, i) => (
          <li key={f.name}>
            <span className={`s-dot s-dot-${f.status}`} aria-hidden="true" />
            <div>
              <b>{f.name}</b>
              <span>
                {f.city} · {i === 0 ? "opened just now" : f.status === "opened" ? `opened ${f.when}` : f.when}
              </span>
            </div>
            {f.status !== "opened" && (
              <button type="button" disabled title="In the real dashboard this resends on WhatsApp">
                {f.status === "draft" ? "Send" : "Resend"}
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="s-dash-budget">
        <b>Wedding budget</b>
        {budget.map((r) => (
          <div key={r.cat} className="s-dash-brow">
            <span>{r.cat}</span>
            <div className="s-dash-track">
              <i style={{ width: `${(r.spent / r.planned) * 100}%` }} />
            </div>
            <span>{Math.round((r.spent / r.planned) * 100)}% spent</span>
          </div>
        ))}
      </div>
    </div>
  );
}
