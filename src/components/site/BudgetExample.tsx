"use client";

import { useMemo, useState } from "react";

/**
 * A working sample of the budget tracker every couple gets. Sample figures only; nothing is saved.
 */
type Cat = { name: string; budget: number };
type Expense = { id: number; cat: string; item: string; amount: number; paid: boolean };

const start: Cat[] = [
  { name: "Venue", budget: 600000 },
  { name: "Catering", budget: 500000 },
  { name: "Decor", budget: 250000 },
  { name: "Outfits", budget: 300000 },
  { name: "Photography", budget: 150000 },
];
const startExpenses: Expense[] = [
  { id: 1, cat: "Venue", item: "Palace lawn booking", amount: 450000, paid: true },
  { id: 2, cat: "Catering", item: "Advance to caterer", amount: 200000, paid: true },
  { id: 3, cat: "Outfits", item: "Lehenga", amount: 180000, paid: false },
  { id: 4, cat: "Decor", item: "Mandap flowers", amount: 90000, paid: false },
];

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default function BudgetExample() {
  const [expenses, setExpenses] = useState(startExpenses);
  const [cat, setCat] = useState(start[0].name);
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const totalBudget = start.reduce((s, c) => s + c.budget, 0);
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const paid = expenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0);
  const byCat = useMemo(() => Object.fromEntries(start.map((c) => [c.name, expenses.filter((e) => e.cat === c.name).reduce((s, e) => s + e.amount, 0)])), [expenses]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(amount.replace(/[^\d]/g, ""));
    if (!item.trim() || !n) return;
    setExpenses((x) => [{ id: Date.now(), cat, item: item.trim().slice(0, 40), amount: Math.min(n, 99_99_999), paid: false }, ...x]);
    setItem("");
    setAmount("");
  };
  const toggle = (id: number) => setExpenses((x) => x.map((e) => (e.id === id ? { ...e, paid: !e.paid } : e)));

  return (
    <div className="s-budget" aria-label="Sample wedding budget tracker">
      <div className="s-budget-top">
        <div>
          <span>Budget</span>
          <b>{inr(totalBudget)}</b>
        </div>
        <div>
          <span>Planned spend</span>
          <b>{inr(spent)}</b>
        </div>
        <div>
          <span>Paid</span>
          <b>{inr(paid)}</b>
        </div>
        <div>
          <span>Left</span>
          <b className={totalBudget - spent < 0 ? "is-over" : ""}>{inr(totalBudget - spent)}</b>
        </div>
      </div>
      <div className="s-budget-cats">
        {start.map((c) => {
          const pct = Math.min(100, (byCat[c.name] / c.budget) * 100);
          return (
            <div key={c.name} className="s-budget-cat">
              <span>{c.name}</span>
              <div className="s-dash-track">
                <i style={{ width: `${pct}%`, background: byCat[c.name] > c.budget ? "#c0392b" : undefined }} />
              </div>
              <span>
                {inr(byCat[c.name])} / {inr(c.budget)}
              </span>
            </div>
          );
        })}
      </div>
      <form className="s-budget-add" onSubmit={add}>
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
          {start.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <input aria-label="What for" placeholder="What for, e.g. Mehendi artist" value={item} onChange={(e) => setItem(e.target.value)} maxLength={40} />
        <input aria-label="Amount in rupees" placeholder="Amount ₹" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} maxLength={9} />
        <button type="submit" className="s-btn s-btn-rani">
          Add expense
        </button>
      </form>
      <ul className="s-budget-list">
        {expenses.map((e) => (
          <li key={e.id}>
            <div>
              <b>{e.item}</b>
              <span>{e.cat}</span>
            </div>
            <span className="s-budget-amt">{inr(e.amount)}</span>
            <button type="button" className={e.paid ? "is-paid" : ""} onClick={() => toggle(e.id)} aria-pressed={e.paid}>
              {e.paid ? "Paid" : "Due"}
            </button>
          </li>
        ))}
      </ul>
      <p className="s-budget-note">Sample figures. Try adding an expense or marking one paid.</p>
    </div>
  );
}
