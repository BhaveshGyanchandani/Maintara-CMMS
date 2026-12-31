import Link from "next/link";

const features = [
  ["Work orders", "Raise, assign and close jobs, with priority and due date on every one."],
  ["Asset register", "Keep each machine's location, criticality and status in one place."],
  ["Preventive maintenance", "Set service intervals and turn a due task into a work order in one click."],
  ["Spare parts", "Track stock against reorder levels so shortages show up early."],
];

const steps = [
  ["Register assets", "List the equipment you maintain and how critical each item is."],
  ["Schedule the work", "Give recurring tasks an interval and see what is due."],
  ["Close the loop", "Technicians update work orders and the dashboard follows."],
];

export default function Home() {
  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand">Maintara</Link>
        <nav aria-label="Main">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <Link href="/signin" className="button">Sign in</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">Computerised maintenance management</p>
          <h1>Fix it before it stops the line.</h1>
          <p className="lead">
            Maintara brings work orders, assets, preventive maintenance and spare parts
            together, so your team knows what needs doing next.
          </p>
          <Link href="/signin" className="button large">Sign in</Link>
          <p className="hint">Accounts are by invitation from your administrator.</p>
        </section>

        <section id="features" className="band">
          <h2>What it covers</h2>
          <div className="grid">
            {features.map(([title, text]) => (
              <article key={title} className="card">
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="band">
          <h2>How it works</h2>
          <ol className="grid steps">
            {steps.map(([title, text]) => (
              <li key={title} className="card">
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="site-footer">© {new Date().getFullYear()} Maintara</footer>
    </>
  );
}
