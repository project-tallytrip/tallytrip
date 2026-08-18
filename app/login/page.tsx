"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
        });
        if (error) throw error;
        setMessage("Check your email to confirm your account, then return to TallyTrip.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-brand-panel">
      <Link className="landing-brand" href="/"><span className="brand-mark">t</span><span>TallyTrip</span></Link>
      <div className="auth-quote"><h1>Your crew.<br/>Your costs.<br/><em>All clear.</em></h1><p>Join a trip, record what you paid, and always know exactly where everyone stands.</p></div>
      <small>Travel together. Settle simply.</small>
    </section>
    <section className="auth-form-panel"><div className="auth-card">
      <h2>{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
      <p>{mode === "signin" ? "Sign in to open your trips and shared expenses." : "Use your own account—trip admins never create or share passwords."}</p>
      <div className="auth-tabs"><button className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>Sign in</button><button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Create account</button></div>
      <form className="auth-form" onSubmit={submit}>
        <label className="field"><span>Email address</span><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
        <label className="field"><span>Password</span><input type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>
        <button className="primary-button" disabled={loading}>{loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      {message && <p className="auth-message" role="status">{message}</p>}
      <Link className="auth-demo-link" href="/dashboard">Explore the demo without signing in →</Link>
    </div></section>
  </main>;
}
