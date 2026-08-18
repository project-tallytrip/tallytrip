"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type View = "overview" | "expenses" | "balances" | "members";
type Member = { id: string; name: string; initials: string; email: string; color: string; role: string };
type Expense = {
  id: number;
  title: string;
  amount: number;
  payer: string;
  date: string;
  time: string;
  place: string;
  category: string;
  splits: Record<string, number>;
  receipt?: string;
};
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const people: Member[] = [
  { id: "you", name: "Gaurav", initials: "GK", email: "gaurav@example.com", color: "#d8ef75", role: "Trip admin" },
  { id: "maya", name: "Maya", initials: "MA", email: "maya@example.com", color: "#f1a26a", role: "Member" },
  { id: "leo", name: "Leo", initials: "LE", email: "leo@example.com", color: "#86c8c2", role: "Member" },
  { id: "noah", name: "Noah", initials: "NO", email: "noah@example.com", color: "#dfc27f", role: "Member" },
];

const categories: Record<string, { icon: string; color: string }> = {
  Stay: { icon: "⌂", color: "mint" },
  Food: { icon: "♨", color: "peach" },
  Transport: { icon: "↗", color: "blue" },
  Activity: { icon: "◇", color: "yellow" },
  Other: { icon: "＋", color: "gray" },
};

const equalSplit = (amount: number, ids = people.map((person) => person.id)) =>
  Object.fromEntries(ids.map((id) => [id, amount / ids.length]));

const initialExpenses: Expense[] = [
  { id: 9, title: "Santorini Villa", amount: 480, payer: "maya", date: "2026-08-18", time: "10:24", place: "Oia, Santorini", category: "Stay", splits: equalSplit(480) },
  { id: 8, title: "Dinner at Thalassa", amount: 156.4, payer: "you", date: "2026-08-17", time: "20:42", place: "Fira, Santorini", category: "Food", splits: equalSplit(156.4) },
  { id: 7, title: "Airport transfer", amount: 72, payer: "leo", date: "2026-08-17", time: "14:15", place: "JTR Airport", category: "Transport", splits: equalSplit(72) },
  { id: 6, title: "Sunset catamaran", amount: 240, payer: "you", date: "2026-08-16", time: "16:30", place: "Vlychada Marina", category: "Activity", splits: equalSplit(240) },
  { id: 5, title: "Villa groceries", amount: 88.2, payer: "noah", date: "2026-08-16", time: "11:08", place: "Oia Market", category: "Food", splits: equalSplit(88.2) },
  { id: 4, title: "Museum tickets", amount: 64, payer: "you", date: "2026-08-15", time: "13:20", place: "Akrotiri", category: "Activity", splits: equalSplit(64) },
  { id: 3, title: "Scooter rental", amount: 120, payer: "you", date: "2026-08-15", time: "09:10", place: "Fira", category: "Transport", splits: equalSplit(120) },
  { id: 2, title: "Coffee & pastries", amount: 31.6, payer: "maya", date: "2026-08-15", time: "08:32", place: "Oia", category: "Food", splits: equalSplit(31.6) },
  { id: 1, title: "Beach club", amount: 180, payer: "you", date: "2026-08-14", time: "18:45", place: "Perissa Beach", category: "Activity", splits: equalSplit(180) },
];

const money = (value: number) => `€${Math.abs(value).toFixed(2)}`;
const displayDate = (value: string) => {
  const today = new Date().toISOString().slice(0, 10);
  if (value === today) return "Today";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`));
};
const displayTime = (value: string) => {
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(2026, 0, 1, hour, minute));
};

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [addOpen, setAddOpen] = useState(false);
  const [settleOpen, setSettleOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [tripMenuOpen, setTripMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [settled, setSettled] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: "",
    amount: "",
    payer: "you",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5),
    place: "",
    method: "equal",
  });
  const [participants, setParticipants] = useState(people.map((person) => person.id));
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState("");
  const [cropOpen, setCropOpen] = useState(false);
  const [cropZoom, setCropZoom] = useState(1);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    const handleInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handleInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleInstall);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const balances = useMemo(() => people.map((person) => {
    const paid = expenses.filter((expense) => expense.payer === person.id).reduce((sum, expense) => sum + expense.amount, 0);
    const share = expenses.reduce((sum, expense) => sum + (expense.splits[person.id] || 0), 0);
    return { ...person, paid, share, net: paid - share };
  }), [expenses]);

  const settlements = useMemo(() => {
    const creditors = balances.filter((person) => person.net > 0.005).map((person) => ({ ...person })).sort((a, b) => b.net - a.net);
    const debtors = balances.filter((person) => person.net < -0.005).map((person) => ({ ...person, debt: -person.net })).sort((a, b) => b.debt - a.debt);
    const result: { key: string; from: Member; to: Member; amount: number }[] = [];
    let creditorIndex = 0;
    let debtorIndex = 0;
    while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
      const creditor = creditors[creditorIndex];
      const debtor = debtors[debtorIndex];
      const amount = Math.min(creditor.net, debtor.debt);
      result.push({ key: `${debtor.id}-${creditor.id}`, from: debtor, to: creditor, amount });
      creditor.net -= amount;
      debtor.debt -= amount;
      if (creditor.net < 0.005) creditorIndex++;
      if (debtor.debt < 0.005) debtorIndex++;
    }
    return result;
  }, [balances]);

  const yourBalance = balances.find((person) => person.id === "you")?.net || 0;
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const filteredExpenses = expenses.filter((expense) =>
    (categoryFilter === "All" || expense.category === categoryFilter) &&
    `${expense.title} ${expense.place}`.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = (message: string) => setToast(message);
  const getPerson = (id: string) => people.find((person) => person.id === id) || people[0];
  const openAddExpense = () => {
    setForm((current) => ({ ...current, date: new Date().toISOString().slice(0, 10), time: new Date().toTimeString().slice(0, 5) }));
    setAddOpen(true);
  };

  const handleReceipt = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setReceipt(String(reader.result));
      setCropOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const useLocation = () => {
    if (!navigator.geolocation) {
      showToast("Location is not available on this device");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((current) => ({ ...current, place: `Current location · ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` }));
        setLocationLoading(false);
      },
      () => {
        setLocationLoading(false);
        showToast("Location permission was not granted");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const submitExpense = (event: FormEvent) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !amount || participants.length === 0) {
      showToast("Add a description, amount, and at least one person");
      return;
    }
    let splits: Record<string, number>;
    if (form.method === "custom") {
      splits = Object.fromEntries(participants.map((id) => [id, Number(customSplits[id] || 0)]));
      const splitTotal = Object.values(splits).reduce((sum, value) => sum + value, 0);
      if (Math.abs(splitTotal - amount) > 0.01) {
        showToast(`Custom shares must add up to ${money(amount)}`);
        return;
      }
    } else {
      splits = equalSplit(amount, participants);
    }
    const nextExpense: Expense = {
      id: Date.now(), title: form.title.trim(), amount, payer: form.payer, category: form.category,
      date: form.date, time: form.time, place: form.place || "Location not added", splits, receipt: receipt || undefined,
    };
    setExpenses((current) => [nextExpense, ...current]);
    setForm((current) => ({ ...current, title: "", amount: "", place: "", method: "equal" }));
    setParticipants(people.map((person) => person.id));
    setCustomSplits({});
    setReceipt("");
    setAddOpen(false);
    setView("overview");
    showToast("Expense added to Greek Escape");
  };

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const result = await installPrompt.userChoice;
      if (result.outcome === "accepted") showToast("TallyTrip is being installed");
      setInstallPrompt(null);
      setInstallOpen(false);
    } else {
      setInstallOpen(true);
    }
  };

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "expenses", label: "Expenses", icon: "↗" },
    { id: "balances", label: "Balances", icon: "◎" },
    { id: "members", label: "Members", icon: "♙" },
  ];

  const ExpenseRow = ({ expense, full = false }: { expense: Expense; full?: boolean }) => {
    const category = categories[expense.category] || categories.Other;
    const payer = getPerson(expense.payer);
    const participantCount = Object.keys(expense.splits).length;
    return <article className={`expense-row ${full ? "expense-row-full" : ""}`}>
      <span className={`expense-icon ${category.color}`}>{category.icon}</span>
      <span className="expense-info"><b>{expense.title}</b><small>{displayDate(expense.date)} · {displayTime(expense.time)} · {expense.place}</small></span>
      {full && <span className="category-pill">{expense.category}</span>}
      <span className="expense-payer"><span className="tiny-avatar" style={{ background: payer.color }}>{payer.initials}</span>{payer.id === "you" ? "You" : payer.name} paid</span>
      <span className="expense-amount"><b>{money(expense.amount)}</b><small>{participantCount} people · {expense.receipt ? "Receipt attached" : "No receipt"}</small></span>
      <button className="more-button" aria-label={`More options for ${expense.title}`} onClick={() => showToast("Expense options opened")}>•••</button>
    </article>;
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setView("overview")}><span className="brand-mark">t</span><span>TallyTrip</span></button>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => setView(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        </nav>
        <button className="install-button" onClick={handleInstall}><span>⇩</span> Install app</button>
        <div className="trip-switcher">
          <span className="eyebrow">CURRENT TRIP</span>
          <button className="trip-chip" onClick={() => setTripMenuOpen(!tripMenuOpen)}><span className="trip-art">GR</span><span><b>Greek Escape</b><small>Aug 14–21 · 4 people</small></span><span>⌄</span></button>
          {tripMenuOpen && <div className="trip-menu"><button><span className="trip-art small">PT</span><span><b>Porto Weekend</b><small>Sep 4–7 · 3 people</small></span></button><button onClick={() => showToast("New trip setup started")}><span className="new-trip">＋</span><b>Create a new trip</b></button></div>}
        </div>
        <div className="profile"><span className="avatar avatar-you">GK</span><span><b>Gaurav</b><small>Trip admin</small></span><button aria-label="Profile options">•••</button></div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div><p className="eyebrow">GREEK ESCAPE</p><h1>{view === "overview" ? "Good morning, Gaurav" : view[0].toUpperCase() + view.slice(1)}</h1></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}>♢<i /></button>
            <button className="primary-button" onClick={openAddExpense}>＋ <span>Add expense</span></button>
            {notificationsOpen && <div className="notifications-popover"><p className="eyebrow">NOTIFICATIONS</p><b>Maya added Santorini Villa</b><small>€480.00 · 12 minutes ago</small><b>Leo joined Greek Escape</b><small>Yesterday at 6:20 PM</small></div>}
          </div>
        </header>

        {view === "overview" && <>
          <section className="balance-hero">
            <div className="balance-copy"><span className="soft-label">YOUR OVERALL BALANCE</span><h2>{yourBalance >= 0 ? "You’re owed" : "You owe"} <strong>{money(yourBalance)}</strong></h2><p>Across {expenses.length} expenses on this trip</p><button onClick={() => setView("balances")}>View balances <span>→</span></button></div>
            <div className="balance-people" aria-label="Trip balances">
              {balances.filter((person) => person.id !== "you").map((person, index) => <div className={`person-bubble p${index + 1}`} key={person.id}><span style={{ background: person.color }}>{person.initials}</span><small>{person.net < 0 ? `${person.name} owes` : `${person.name} is owed`}<br/><b>{money(person.net)}</b></small></div>)}
            </div>
          </section>

          <section className="quick-stats" aria-label="Trip summary">
            <div><span className="stat-icon mint">∑</span><p>Total trip spend<b>{money(totalSpent)}</b></p></div>
            <div><span className="stat-icon peach">♙</span><p>Your total paid<b>{money(balances[0].paid)}</b></p></div>
            <div><span className="stat-icon blue">≋</span><p>Your fair share<b>{money(balances[0].share)}</b></p></div>
          </section>

          <section className="content-grid">
            <div className="expenses-card">
              <div className="section-heading"><div><h3>Recent expenses</h3><p>Everything added to Greek Escape</p></div><button onClick={() => setView("expenses")}>View all</button></div>
              <div className="expense-list">{expenses.slice(0, 4).map((expense) => <ExpenseRow key={expense.id} expense={expense} />)}</div>
            </div>
            <aside className="settle-card">
              <span className="settle-icon">✓</span><p className="eyebrow">SMART SETTLEMENT</p><h3>Settle the trip in<br/>just {settlements.length} payments</h3><p>We found the simplest way for everyone to get even.</p><div className="mini-avatars">{people.map((person) => <span className="avatar" key={person.id} style={{ background: person.color }}>{person.initials}</span>)}</div><button onClick={() => setSettleOpen(true)}>See who pays whom <span>→</span></button>
            </aside>
          </section>
        </>}

        {view === "expenses" && <section className="view-card expenses-view">
          <div className="view-heading"><div><h2>Every expense, in one place</h2><p>{expenses.length} payments · {money(totalSpent)} total</p></div><button className="outline-button" onClick={() => showToast("Expense report prepared")}>⇩ Export</button></div>
          <div className="filter-bar"><label className="search-field"><span>⌕</span><input aria-label="Search expenses" placeholder="Search expenses or places" value={search} onChange={(event) => setSearch(event.target.value)} /></label><div className="filter-chips">{["All", "Stay", "Food", "Transport", "Activity"].map((category) => <button key={category} onClick={() => setCategoryFilter(category)} className={categoryFilter === category ? "active" : ""}>{category}</button>)}</div></div>
          <div className="expense-list full-list">{filteredExpenses.length ? filteredExpenses.map((expense) => <ExpenseRow key={expense.id} expense={expense} full />) : <div className="empty-state"><span>⌕</span><h3>No expenses found</h3><p>Try another search or category.</p></div>}</div>
        </section>}

        {view === "balances" && <section className="balances-layout">
          <div className="view-card balances-card">
            <div className="view-heading"><div><h2>Trip balances</h2><p>Based on all recorded expenses</p></div><span className="live-pill">● Live</span></div>
            <div className="balance-list">{balances.map((person) => <article key={person.id} className="balance-row"><span className="large-avatar" style={{ background: person.color }}>{person.initials}</span><span><b>{person.id === "you" ? "You" : person.name}</b><small>Paid {money(person.paid)} · Share {money(person.share)}</small></span><span className={`net-amount ${person.net >= 0 ? "positive" : "negative"}`}><small>{person.net >= 0 ? "gets back" : "owes"}</small><b>{money(person.net)}</b></span></article>)}</div>
          </div>
          <aside className="view-card payment-plan"><p className="eyebrow">SIMPLEST PLAN</p><h2>{settlements.length} payments<br/>and you’re even</h2><div className="plan-list">{settlements.map((payment) => <div key={payment.key} className={settled.includes(payment.key) ? "paid" : ""}><span className="tiny-avatar" style={{ background: payment.from.color }}>{payment.from.initials}</span><p><b>{payment.from.name}</b><small>pays {payment.to.id === "you" ? "you" : payment.to.name}</small></p><strong>{money(payment.amount)}</strong><button onClick={() => { setSettled((current) => [...current, payment.key]); showToast("Payment marked as settled"); }}>{settled.includes(payment.key) ? "Paid" : "Mark paid"}</button></div>)}</div><button className="primary-button wide" onClick={() => setSettleOpen(true)}>Review settlement</button></aside>
        </section>}

        {view === "members" && <section className="view-card members-view">
          <div className="view-heading"><div><h2>Your travel crew</h2><p>{people.length} people can add and split expenses</p></div><button className="primary-button" onClick={() => setInviteOpen(true)}>＋ Invite member</button></div>
          <div className="member-grid">{people.map((person) => {
            const balance = balances.find((item) => item.id === person.id)!;
            return <article className="member-card" key={person.id}><div><span className="large-avatar" style={{ background: person.color }}>{person.initials}</span>{person.id === "you" && <span className="admin-badge">ADMIN</span>}</div><h3>{person.id === "you" ? "You" : person.name}</h3><p>{person.email}</p><div className="member-summary"><span>Paid<b>{money(balance.paid)}</b></span><span>Balance<b className={balance.net >= 0 ? "positive" : "negative"}>{balance.net >= 0 ? "+" : "−"}{money(balance.net)}</b></span></div><button onClick={() => showToast(`${person.name}'s member details opened`)}>View details →</button></article>;
          })}<button className="invite-card" onClick={() => setInviteOpen(true)}><span>＋</span><b>Invite someone</b><small>Share a secure trip code</small></button></div>
          <div className="trip-code-strip"><span className="code-icon">#</span><div><b>Trip invite code</b><small>Friends can use this code to join Greek Escape</small></div><code>GREEK-824</code><button onClick={() => { navigator.clipboard?.writeText("GREEK-824"); showToast("Invite code copied"); }}>Copy code</button></div>
        </section>}
      </section>

      <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.slice(0, 3).map((item) => <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}><span>{item.icon}</span>{item.label}</button>)}<button className="mobile-add" onClick={openAddExpense} aria-label="Add expense">＋</button><button className={view === "members" ? "active" : ""} onClick={() => setView("members")}><span>♙</span>Members</button></nav>

      {addOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAddOpen(false); }}>
        <section className="modal expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-title">
          <header><div><p className="eyebrow">GREEK ESCAPE</p><h2 id="expense-title">Add an expense</h2></div><button className="close-button" onClick={() => setAddOpen(false)} aria-label="Close">×</button></header>
          <form onSubmit={submitExpense}>
            <div className="amount-row"><span>€</span><input autoFocus inputMode="decimal" aria-label="Expense amount" placeholder="0.00" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></div>
            <div className="form-grid">
              <label className="field full"><span>What was it for?</span><input placeholder="e.g. Dinner at Thalassa" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
              <label className="field"><span>Paid by</span><select value={form.payer} onChange={(event) => setForm({ ...form, payer: event.target.value })}>{people.map((person) => <option value={person.id} key={person.id}>{person.id === "you" ? "You" : person.name}</option>)}</select></label>
              <label className="field"><span>Category</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{Object.keys(categories).map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="field"><span>Date</span><input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
              <label className="field"><span>Time</span><input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></label>
              <label className="field full"><span>Place</span><div className="location-input"><input placeholder="Add a place or use your location" value={form.place} onChange={(event) => setForm({ ...form, place: event.target.value })} /><button type="button" onClick={useLocation}>{locationLoading ? "Locating…" : "⌖ Use current"}</button></div></label>
            </div>

            <fieldset className="split-section"><legend>Split with</legend><div className="split-method"><button type="button" className={form.method === "equal" ? "active" : ""} onClick={() => setForm({ ...form, method: "equal" })}>Equal</button><button type="button" className={form.method === "custom" ? "active" : ""} onClick={() => setForm({ ...form, method: "custom" })}>Custom amounts</button></div>
              <div className="participant-list">{people.map((person) => {
                const selected = participants.includes(person.id);
                return <label key={person.id} className={!selected ? "deselected" : ""}><input type="checkbox" checked={selected} onChange={() => setParticipants((current) => selected ? current.filter((id) => id !== person.id) : [...current, person.id])} /><span className="tiny-avatar" style={{ background: person.color }}>{person.initials}</span><b>{person.id === "you" ? "You" : person.name}</b>{form.method === "custom" && selected ? <span className="custom-amount">€<input aria-label={`${person.name} share`} inputMode="decimal" value={customSplits[person.id] || ""} onChange={(event) => setCustomSplits({ ...customSplits, [person.id]: event.target.value })} /></span> : <small>{selected && form.amount ? money(Number(form.amount) / participants.length) : "—"}</small>}</label>;
              })}</div>
            </fieldset>

            <div className="receipt-area">{receipt ? <div className="receipt-preview"><div className="receipt-thumb" style={{ backgroundImage: `url(${receipt})`, backgroundSize: `${cropZoom * 100}%` }} /><span><b>Receipt attached</b><small>Ready to save with this expense</small></span><button type="button" onClick={() => setCropOpen(true)}>Edit crop</button></div> : <label className="upload-receipt"><input type="file" accept="image/*" capture="environment" onChange={handleReceipt} /><span>▣</span><b>Take or upload receipt</b><small>You can crop it before saving</small></label>}</div>
            <footer><button type="button" className="text-button" onClick={() => setAddOpen(false)}>Cancel</button><button className="primary-button" type="submit">Add expense · {form.amount ? money(Number(form.amount)) : "€0.00"}</button></footer>
          </form>
        </section>
      </div>}

      {/* A local data URL is required here so the crop control updates before upload. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cropOpen && receipt && <div className="modal-backdrop crop-layer"><section className="modal crop-modal" role="dialog" aria-modal="true" aria-labelledby="crop-title"><header><div><p className="eyebrow">RECEIPT PHOTO</p><h2 id="crop-title">Crop your receipt</h2></div><button className="close-button" onClick={() => setCropOpen(false)}>×</button></header><div className="crop-stage"><img src={receipt} alt="Receipt to crop" style={{ transform: `scale(${cropZoom})` }} /><div className="crop-frame"><i/><i/><i/><i/></div></div><label className="zoom-control"><span>−</span><input type="range" min="1" max="2" step="0.05" value={cropZoom} onChange={(event) => setCropZoom(Number(event.target.value))} /><span>＋</span></label><footer><button className="text-button" onClick={() => { setReceipt(""); setCropOpen(false); }}>Remove</button><button className="primary-button" onClick={() => setCropOpen(false)}>Use this crop</button></footer></section></div>}

      {settleOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettleOpen(false); }}><section className="modal settle-modal" role="dialog" aria-modal="true" aria-labelledby="settle-title"><header><div><p className="eyebrow">SMART SETTLEMENT</p><h2 id="settle-title">Settle Greek Escape</h2></div><button className="close-button" onClick={() => setSettleOpen(false)}>×</button></header><div className="settle-summary"><span>✓</span><div><b>{settlements.length} payments gets everyone even</b><small>We minimise the number of transfers automatically.</small></div></div><div className="settlement-list">{settlements.map((payment, index) => <article key={payment.key}><span className="step-number">{index + 1}</span><span className="large-avatar" style={{ background: payment.from.color }}>{payment.from.initials}</span><div><b>{payment.from.name} pays {payment.to.id === "you" ? "you" : payment.to.name}</b><small>Suggested transfer</small></div><strong>{money(payment.amount)}</strong><button className={settled.includes(payment.key) ? "done" : ""} onClick={() => { if (!settled.includes(payment.key)) setSettled((current) => [...current, payment.key]); showToast("Payment marked as settled"); }}>{settled.includes(payment.key) ? "✓ Paid" : "Mark paid"}</button></article>)}</div><footer><p>Balances update for everyone when a payment is marked as paid.</p><button className="primary-button" onClick={() => setSettleOpen(false)}>Done</button></footer></section></div>}

      {inviteOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setInviteOpen(false); }}><section className="modal invite-modal" role="dialog" aria-modal="true" aria-labelledby="invite-title"><header><div><p className="eyebrow">GROW THE CREW</p><h2 id="invite-title">Invite to Greek Escape</h2></div><button className="close-button" onClick={() => setInviteOpen(false)}>×</button></header><div className="invite-illustration"><span>MA</span><span>LE</span><span>＋</span></div><p>Share this secure code. New members create their own account and join the trip—no shared passwords needed.</p><div className="copy-code"><code>GREEK-824</code><button onClick={() => { navigator.clipboard?.writeText("GREEK-824"); showToast("Invite code copied"); }}>Copy</button></div><div className="share-actions"><button onClick={() => showToast("Share sheet opened")}>↗ Share invite link</button><button onClick={() => showToast("QR code ready to scan")}>▦ Show QR code</button></div></section></div>}

      {installOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setInstallOpen(false); }}><section className="modal install-modal" role="dialog" aria-modal="true" aria-labelledby="install-title"><button className="close-button floating" onClick={() => setInstallOpen(false)}>×</button><span className="app-icon">t</span><h2 id="install-title">Take TallyTrip with you</h2><p>Install this prototype on Android or iPhone for a full-screen, app-like experience.</p><div className="install-steps"><span>1</span><p><b>On iPhone</b>Tap Share in Safari, then “Add to Home Screen”.</p><span>2</span><p><b>On Android</b>Open the browser menu, then tap “Install app”.</p></div><button className="primary-button wide" onClick={() => setInstallOpen(false)}>Got it</button></section></div>}

      {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
    </main>
  );
}
