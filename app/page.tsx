import Image from "next/image";
import Link from "next/link";

const features = [
  { icon: "÷", title: "Split your way", text: "Equal, percentage, shares, or exact custom amounts." },
  { icon: "▣", title: "Keep every receipt", text: "Photograph, crop, upload, and find bills later." },
  { icon: "✓", title: "Settle simply", text: "See the fewest payments needed to make everyone even." },
];

export default function LandingPage() {
  return <main className="landing-page">
    <header className="landing-header">
      <Link className="landing-brand" href="/"><span className="brand-mark">t</span><span>TallyTrip</span></Link>
      <nav aria-label="Website navigation"><a href="#features">Features</a><a href="#how-it-works">How it works</a><Link href="/login">Sign in</Link><Link className="header-cta" href="/dashboard">Open prototype</Link></nav>
    </header>

    <section className="landing-hero">
      <div className="hero-copy">
        <p className="hero-kicker"><span>●</span> Expenses everyone understands</p>
        <h1>Travel together.<br/><em>Settle simply.</em></h1>
        <p className="hero-lede">Name the trip, invite your crew, capture every payment, and let TallyTrip work out who owes whom.</p>
        <div className="hero-actions"><Link className="hero-primary" href="/dashboard">Explore the prototype <span>→</span></Link><Link className="hero-secondary" href="/login">Connect your account</Link></div>
        <div className="hero-trust"><div className="stacked-faces"><span>MA</span><span>LE</span><span>NO</span><span>GK</span></div><p><b>Built for the whole crew</b><small>Web, Android and iPhone ready</small></p></div>
      </div>
      <div className="hero-art-wrap">
        <div className="hero-art-accent">4 friends · 1 fair total</div>
        <Image className="hero-art" src="/tallytrip-hero.png" alt="Friends travelling together with expenses flowing into a balanced settlement" width={1536} height={1024} priority />
        <div className="hero-float-card"><span>✓</span><p><b>All settled</b><small>in just 3 payments</small></p></div>
      </div>
    </section>

    <section className="landing-features" id="features">
      <div className="feature-intro"><p className="eyebrow">ONE TRIP. ONE SHARED TRUTH.</p><h2>Less maths.<br/>More memories.</h2></div>
      {features.map((feature) => <article key={feature.title}><span>{feature.icon}</span><div><h3>{feature.title}</h3><p>{feature.text}</p></div></article>)}
    </section>

    <section className="how-strip" id="how-it-works"><p><span>01</span>Create a trip</p><i>→</i><p><span>02</span>Add your crew</p><i>→</i><p><span>03</span>Log and split expenses</p><i>→</i><p><span>04</span>Settle up</p></section>
  </main>;
}
