import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CarFront,
  Check,
  CircleCheckBig,
  Crop,
  House,
  LocateFixed,
  Map,
  MapPin,
  MapPinned,
  Play,
  ReceiptText,
  Route,
  ScanLine,
  Sparkles,
  Split,
  UtensilsCrossed,
} from "lucide-react";
import styles from "./landing.module.css";

const expenses = [
  { icon: House, title: "Casa da Rua", meta: "Stay · Paid by Maya", amount: "€486.00", tone: "peach" },
  { icon: UtensilsCrossed, title: "Taberna dinner", meta: "Food · Paid by Leo", amount: "€128.40", tone: "mint" },
  { icon: CarFront, title: "Airport rides", meta: "Transport · Paid by Nora", amount: "€64.80", tone: "sky" },
];

const features = [
  { number: "01", title: "Split it your way", text: "Equal, exact amounts, percentages, or shares. Every person can see how the total became their total.", icon: Split, theme: "violet" },
  { number: "02", title: "Keep the proof", text: "Photograph a bill, crop it cleanly, and keep it beside the expense instead of buried in a camera roll.", icon: ScanLine, theme: "coral" },
  { number: "03", title: "Remember the moment", text: "Add date, time, place, and optional phone location automatically while the memory is still fresh.", icon: MapPinned, theme: "gold" },
  { number: "04", title: "Settle with fewer taps", text: "TallyTrip turns a web of balances into the fewest clear repayments needed to make everyone even.", icon: Route, theme: "lime" },
];

const steps = [
  { number: "01", title: "Name the adventure", text: "Create a private trip and invite your people with one simple code." },
  { number: "02", title: "Drop in every spend", text: "Add who paid, who joined, and the split that feels fair for that expense." },
  { number: "03", title: "Leave even", text: "See who owes whom, record repayments, and close the trip with no loose ends." },
];

export default function LandingPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="TallyTrip home">
          <Image src="/tallytrip-logo.jpg" alt="Tally Trip — travel together, settle simply" width={1648} height={592} priority />
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#settle">Why TallyTrip</a>
        </nav>
        <div className={styles.headerActions}>
          <Link className={styles.signIn} href="/login">Sign in</Link>
          <Link className={styles.startButton} href="/login">Start a trip <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}><Sparkles aria-hidden="true" /> The shared travel tab, sorted</p>
          <h1>Good trips.<br/><em>Zero money drama.</em></h1>
          <p className={styles.lede}>Capture every payment, split it your way, and see the simplest path back to even—before the group chat gets awkward.</p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryCta} href="/login">Create your first trip <ArrowRight aria-hidden="true" /></Link>
            <Link className={styles.secondaryCta} href="/dashboard"><span><Play aria-hidden="true" /></span> See the live prototype</Link>
          </div>
          <div className={styles.proof}>
            <div className={styles.avatarStack}><span>MK</span><span>LE</span><span>NO</span><span>+2</span></div>
            <p><b>Made for the whole travel crew</b><small>Equal, custom, percentage, or share-based splits</small></p>
          </div>
        </div>

        <div className={styles.heroVisual} aria-label="TallyTrip trip balance preview">
          <div className={styles.sunDisc} />
          <div className={styles.tripCard}>
            <div className={styles.cardTopline}>
              <div><span className={styles.miniLabel}>CURRENT TRIP</span><h2>Lisbon long weekend</h2></div>
              <button type="button" aria-label="Trip options">•••</button>
            </div>
            <div className={styles.balanceStrip}>
              <div><span>You paid</span><strong>€412.20</strong></div>
              <div><span>Your share</span><strong>€286.35</strong></div>
              <div className={styles.positiveBalance}><span>You get back</span><strong>€125.85</strong></div>
            </div>
            <div className={styles.expenseHeading}><span>Latest expenses</span><button type="button">View all</button></div>
            <div className={styles.expenseList}>
              {expenses.map((expense) => {
                const ExpenseIcon = expense.icon;
                return <article className={styles.expense} key={expense.title}>
                  <span className={`${styles.expenseIcon} ${styles[expense.tone]}`}><ExpenseIcon aria-hidden="true" /></span>
                  <p><b>{expense.title}</b><small>{expense.meta}</small></p>
                  <strong>{expense.amount}</strong>
                </article>;
              })}
            </div>
          </div>
          <div className={styles.settledCard}><span><CircleCheckBig aria-hidden="true" /></span><p><b>Smart settle-up</b><small>5 balances → 2 payments</small></p></div>
          <div className={styles.receiptCard}><span><ReceiptText aria-hidden="true" /></span><p><b>Receipt saved</b><small>Time & place added</small></p></div>
        </div>
      </section>

      <section className={styles.promiseBar} aria-label="TallyTrip benefits">
        <p><span>01</span> Private trip groups</p><i>✦</i>
        <p><span>02</span> Clear split breakdowns</p><i>✦</i>
        <p><span>03</span> Receipts in one place</p><i>✦</i>
        <p><span>04</span> Fewer repayments</p>
      </section>

      <section className={styles.stepsSection} id="how-it-works">
        <div className={styles.sectionIntro}>
          <p className={styles.kicker}><Sparkles aria-hidden="true" /> How it works</p>
          <h2>From first coffee<br/>to final transfer.</h2>
          <p>One shared space follows the trip from planning to payback.</p>
        </div>
        <div className={styles.stepsGrid}>
          {steps.map((step) => (
            <article className={styles.stepCard} key={step.number}>
              <span className={styles.stepNumber}>{step.number}</span>
              <div className={styles.stepVisual} aria-hidden="true">
                {step.number === "01" && <><span className={styles.tripStamp}><Map aria-hidden="true" /></span><i>Lisbon long weekend</i><b>5 travellers</b></>}
                {step.number === "02" && <><span className={styles.addCircle}><ReceiptText aria-hidden="true" /></span><i>Taberna dinner</i><b>€128.40 · split equally</b></>}
                {step.number === "03" && <><span className={styles.doneCircle}><CircleCheckBig aria-hidden="true" /></span><i>Everyone is even</i><b>Trip settled</b></>}
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.receiptStory}>
        <div className={styles.photoWrap}>
          <Image src="/tallytrip-hero.png" alt="Friends enjoying a trip together while TallyTrip keeps the expenses organized" width={1536} height={1024} />
          <div className={styles.photoLabel}><span><MapPin aria-hidden="true" /></span><p><b>Mercado da Ribeira</b><small>Lisbon · 20:42</small></p></div>
          <div className={styles.scanCard}>
            <div className={styles.scanTop}><span>RECEIPT CAPTURE</span><b>✓ Cropped</b></div>
            <div className={styles.receiptLines}><i/><i/><i/><strong>€86.20</strong></div>
          </div>
        </div>
        <div className={styles.storyCopy}>
          <p className={styles.kicker}><Sparkles aria-hidden="true" /> Receipts that remember</p>
          <h2>Paper fades.<br/><em>The details don&apos;t.</em></h2>
          <p>Take a photo when you pay. TallyTrip keeps the bill, payment time, and place beside the expense, so nobody has to reconstruct the night three days later.</p>
          <ul>
            <li><span><Camera aria-hidden="true" /></span><b>Photograph or upload</b><small>Use the camera you already carry.</small></li>
            <li><span><Crop aria-hidden="true" /></span><b>Crop before saving</b><small>Keep only the part that matters.</small></li>
            <li><span><LocateFixed aria-hidden="true" /></span><b>Add context automatically</b><small>Opt in to your phone&apos;s time and location.</small></li>
          </ul>
        </div>
      </section>

      <section className={styles.featuresSection} id="features">
        <div className={styles.featuresHeading}>
          <p className={styles.kicker}><Sparkles aria-hidden="true" /> Built for real group trips</p>
          <h2>Fair is a feature.</h2>
          <p>Not every meal, room, or taxi should be split the same way. TallyTrip makes the choice visible—and the maths easy to trust.</p>
        </div>
        <div className={styles.featureGrid}>
          {features.map((feature) => {
            const FeatureIcon = feature.icon;
            return <article className={`${styles.featureCard} ${styles[feature.theme]}`} key={feature.number}>
              <div className={styles.featureTop}><span>{feature.number}</span><i><FeatureIcon aria-hidden="true" /></i></div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              {feature.number === "01" && <div className={styles.splitPills}><span>Equal</span><span>Exact</span><span>%</span><span>Shares</span></div>}
              {feature.number === "02" && <div className={styles.miniReceipt}><span/><span/><span/><b>€128.40</b></div>}
              {feature.number === "03" && <div className={styles.contextChip}><span><MapPin aria-hidden="true" /></span><p><b>Near Praça do Comércio</b><small>Today, 8:42 PM</small></p></div>}
              {feature.number === "04" && <div className={styles.paymentRoute}><span>MA</span><i>€42</i><span>LE</span><i>€18</i><span>NO</span></div>}
            </article>;
          })}
        </div>
      </section>

      <section className={styles.settleSection} id="settle">
        <div className={styles.settleCopy}>
          <p className={styles.kicker}><Sparkles aria-hidden="true" /> The calm ending</p>
          <h2>A clean way<br/>back to <em>zero.</em></h2>
          <p>TallyTrip checks what everyone paid against what everyone owed, then suggests a shorter repayment plan. No mental arithmetic. No public spreadsheet trial.</p>
          <div className={styles.settleStats}>
            <div><strong>12</strong><span>expenses logged</span></div>
            <div><strong>5</strong><span>traveller balances</span></div>
            <div><strong>2</strong><span>payments to settle</span></div>
          </div>
        </div>
        <div className={styles.settlePlan}>
          <div className={styles.planHeader}><div><span className={styles.miniLabel}>SUGGESTED SETTLEMENT</span><h3>Everyone gets even in 2 steps</h3></div><span className={styles.liveBadge}>● LIVE</span></div>
          <article><span className={styles.planAvatar}>LE</span><p><b>Leo pays Maya</b><small>Balances Leo&apos;s food and stay share</small></p><strong>€72.45</strong><button type="button">Mark paid</button></article>
          <article><span className={styles.planAvatar}>NO</span><p><b>Nora pays Maya</b><small>Clears the remaining group balance</small></p><strong>€53.40</strong><button type="button">Mark paid</button></article>
          <div className={styles.planComplete}><span><Check aria-hidden="true" /></span><p><b>Then everyone is even</b><small>€125.85 returned · 0 balances left</small></p></div>
        </div>
      </section>

      <section className={styles.valuesSection}>
        <div className={styles.valuesHeading}><span className={styles.spark}><Sparkles aria-hidden="true" /></span><h2>Built for the part of travel<br/>nobody puts in the photo dump.</h2></div>
        <div className={styles.valueList}>
          <article><span>01</span><h3>Clear by default</h3><p>Every expense shows who paid, who joined, and exactly how each share was calculated.</p></article>
          <article><span>02</span><h3>Private to your crew</h3><p>Trips and receipt files stay behind member access and database-level security rules.</p></article>
          <article><span>03</span><h3>Friendly, not financial</h3><p>Simple language and gentle prompts make settling up feel like part of the trip—not an audit.</p></article>
        </div>
      </section>

      <section className={styles.finalCta}>
        <div className={styles.ctaOrb}>T</div>
        <p>YOUR NEXT TRIP DESERVES A CLEAN TAB</p>
        <h2>Bring the people.<br/><em>We&apos;ll bring the balance.</em></h2>
        <div><Link className={styles.lightCta} href="/login">Start a TallyTrip <ArrowRight aria-hidden="true" /></Link><Link className={styles.ghostCta} href="/dashboard">Explore the prototype</Link></div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}><Image src="/tallytrip-logo.jpg" alt="Tally Trip" width={1648} height={592} /><p>Travel together, settle simply.</p></div>
        <div><b>Product</b><a href="#features">Features</a><a href="#how-it-works">How it works</a><Link href="/dashboard">Prototype</Link></div>
        <div><b>Account</b><Link href="/login">Sign in</Link><Link href="/login">Create account</Link></div>
        <div><b>Coming next</b><span>Android app</span><span>iPhone app</span></div>
        <p className={styles.copyright}>© 2026 TallyTrip. Made for better group trips.</p>
      </footer>
    </main>
  );
}
