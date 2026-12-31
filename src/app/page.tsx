import Link from "next/link";
import { Icon, Logo } from "@/components/icons";
import { LiveBoard } from "@/components/marketing/live-board";
import { ModuleTabs } from "@/components/marketing/module-tabs";
import { StockStory } from "@/components/marketing/stock-story";
import "./landing.css";

// Mirrors src/lib/permissions.ts.
const roles = [
  ["Admin", "Invites people, sets roles and can do everything a manager can."],
  ["Manager", "Assigns work, edits assets and schedules, and manages stock."],
  ["Technician", "Raises jobs, updates their own, and books out the parts they use."],
  ["Viewer", "Reads everything and changes nothing."],
];

const questions = [
  ["How do I get an account?", "An administrator sends you an invite link. There is no public sign-up."],
  ["I forgot my password.", "Ask your administrator for a reset link. It lasts 24 hours and works once."],
  ["Does it order parts for me?", "No. It flags parts at or below their reorder level so that you can order them."],
  ["Can I use it on a phone?", "Yes. It runs in the phone's browser; there is no separate app to install."],
];

export default function Home() {
  return (
    <div className="landing">
      <header className="top">
        <Link href="/" aria-label="Maintara home"><Logo /></Link>
        <nav aria-label="Main">
          <a href="#inventory">Inventory</a>
          <a href="#modules">Modules</a>
          <a href="#roles">Roles</a>
          <Link href="/signin" className="button">Sign in</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="kicker">Maintenance and spare parts</p>
            <h1>The part is on the shelf <em>before</em> the machine stops.</h1>
            <p className="lead">
              Maintara ties every job to the parts it uses, so the count stays honest
              and shortages show while there is still time to act.
            </p>
            <div className="actions">
              <Link href="/signin" className="button large">Sign in <Icon name="arrow" /></Link>
              <a href="#inventory" className="button large ghost">See how stock is tracked</a>
            </div>
            <p className="hint">Accounts are by invitation from your administrator.</p>
          </div>
          <LiveBoard />
        </section>

        <section id="inventory" className="section">
          <header className="section-head">
            <p className="kicker">Inventory</p>
            <h2>Follow one bearing from shelf to job and back</h2>
          </header>
          <StockStory />
        </section>

        <section id="modules" className="section tinted">
          <header className="section-head">
            <p className="kicker">Modules</p>
            <h2>Four records that feed each other</h2>
          </header>
          <ModuleTabs />
        </section>

        <section id="roles" className="section">
          <header className="section-head">
            <p className="kicker">Roles</p>
            <h2>Each person sees the buttons they need</h2>
          </header>
          <dl className="roles">
            {roles.map(([name, text]) => (
              <div key={name} className="reveal"><dt>{name}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </section>

        <section className="section faq">
          <h2>Questions</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section className="closing">
          <h2>Check the shelf before the shift starts.</h2>
          <Link href="/signin" className="button large">Sign in <Icon name="arrow" /></Link>
        </section>
      </main>

      <footer className="bottom">
        <Logo />
        <span>© {new Date().getFullYear()} Maintara</span>
      </footer>
    </div>
  );
}
