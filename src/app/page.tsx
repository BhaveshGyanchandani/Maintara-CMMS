import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { HeroPreview } from "@/components/marketing/hero-preview";
import { ReorderCalculator } from "@/components/marketing/reorder-calculator";
import { Stockroom } from "@/components/marketing/stockroom";
import { ModuleTabs } from "@/components/marketing/module-tabs";
import { StockStory } from "@/components/marketing/stock-story";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./landing.css";

const uses: [string, string, IconName][] = [
  ["Factories and plants", "Spares booked against work orders, next to your machines.", "asset"],
  ["Local shops", "Live counts and a buying list. It does not bill customers.", "parts"],
  ["Garages and workshops", "Parts recorded on the job that used them.", "order"],
  ["Buildings and facilities", "Recurring upkeep with its consumables in stock.", "calendar"],
];

const ticks = ["Reorder warnings on the dashboard", "Every movement recorded against a person", "Works in the browser on a phone"];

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
  ["Can a small shop use it?", "Yes, for keeping stock counts and reorder levels. It has no billing or sales register."],
  ["Can I use it on a phone?", "Yes. It runs in the phone's browser; there is no separate app to install."],
];

export default function Home() {
  return (
    <div className="landing">
      <SiteHeader />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="kicker">CMMS with inventory control</p>
            <h1>Know what is on every shelf, <em>before</em> it runs out.</h1>
            <p className="lead">
              Maintara keeps work orders, machines, preventive maintenance and stock in one
              place, so the part a job needs is there when the job starts.
            </p>
            <ul className="ticks">
              {ticks.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="actions">
              <Link href="/signin" className="button large">Sign in <Icon name="arrow" /></Link>
              <a href="#try" className="button large ghost">Try the stockroom</a>
            </div>
            <p className="hint">Accounts are by invitation from your administrator.</p>
          </div>
          <HeroPreview />
        </section>

        <section className="uses" aria-label="Who it is for">
          {uses.map(([who, what, icon]) => (
            <article key={who}>
              <span className="use-icon"><Icon name={icon} size={22} /></span>
              <div><h3>{who}</h3><p>{what}</p></div>
            </article>
          ))}
        </section>

        <section id="try" className="section tinted">
          <header className="section-head">
            <p className="kicker">Try it</p>
            <h2>Run a practice stockroom</h2>
            <p className="lead">Choose a kind of business, pick an item and move stock. Watch the reorder list.</p>
          </header>
          <Stockroom />
        </section>

        <section id="inventory" className="section">
          <header className="section-head">
            <p className="kicker">Inventory</p>
            <h2>Follow one bearing from shelf to job and back</h2>
            <p className="lead">Four steps, who does each one, and what changes. Click through it.</p>
          </header>
          <StockStory />
        </section>

        <section id="reorder" className="section">
          <header className="section-head">
            <p className="kicker">Reorder level</p>
            <h2>Not sure when to reorder? Work it out.</h2>
          </header>
          <ReorderCalculator />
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

        <section id="faq" className="section faq">
          <h2>Questions</h2>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section className="closing">
          <h2>Check the shelf before you open the doors.</h2>
          <Link href="/signin" className="button large">Sign in <Icon name="arrow" /></Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
