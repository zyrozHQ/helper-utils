import Link from "next/link";
import { manifests } from "@helperutils/tools";
import { Wordmark } from "../../components/ui/wordmark";
import { WORKBENCH_PATH, toolPath } from "../../lib/site";
import type { CatalogTool } from "./find-tools";
import { HeroDemo } from "./hero-demo";
import styles from "./landing.module.css";
import { macCatalog } from "./mac-catalog";
import { ToolCloud } from "./tool-cloud";
import type { CloudRow } from "./tool-cloud";
import { TypeTabs } from "./type-tabs";

const GITHUB = "https://github.com/zyrozHQ/helper-utils";
const SUGGEST = `${GITHUB}/issues/new?title=`;

/** A tool links to its page once it is built, which is when a manifest has its name. */
const built = new Map(manifests.map(({ id, name }) => [name, toolPath(id)]));
const tools: CatalogTool[] = macCatalog.flatMap(({ group, tools: names }) =>
  names.map((name) => ({ name, group, href: built.get(name) })),
);

/** The same scattered look on every build: each of the 250 names once, in ten rows. */
function cloudRows(): CloudRow[] {
  const rand = (n: number) => {
    const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return Math.round((x - Math.floor(x)) * 1000) / 1000;
  };
  return Array.from({ length: 10 }, (_, r) => {
    const words = Array.from({ length: 25 }, (_, c) => {
      const i = r * 25 + c;
      const tool = tools[(i * 97) % tools.length]!;
      const size = Math.round(15 + rand(i) * rand(i) * 21);
      return {
        name: tool.name,
        href: tool.href,
        style: {
          fontSize: size,
          fontWeight: size > 24 ? 700 : 400,
          opacity: Math.round((0.16 + rand(i + 300) * 0.3) * 100) / 100,
          marginRight: Math.round(18 + rand(i + 600) * 70),
          top: Math.round((rand(i + 900) - 0.5) * 30),
        },
      };
    });
    return {
      speed: Math.round((0.7 + rand(r + 50) * 0.8) * 100) / 100,
      words: [...words, ...words],
    };
  });
}

const DOWNLOAD = (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 4v11" />
    <path d="M7 10l5 5 5-5" />
    <path d="M5 20h14" />
  </svg>
);

const CHECK = (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="#7fd6c2"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12l4 4 10-10" />
  </svg>
);

const PROMISES = [
  ["Works offline", "Every tool runs on your Mac."],
  ["No account", "Nothing to sign in to, nothing collected."],
  ["Nothing you copy is saved", "It's read when you press the shortcut, and that's all."],
  ["Open source", "MIT licensed, so you can read every line."],
] as const;

const MOCK = [
  ["JSON formatter", "Paste anything"],
  ["JSON tree viewer", "Everyday JSON"],
  ["JSON diff", "Everyday JSON"],
  ["JSON ↔ YAML", "Everyday JSON"],
  ["JSON → TypeScript", "JSON to code"],
  ["JSON Schema validator", "Schemas and test data"],
] as const;

/** A link to a tool's page if it is built, or a note that it comes with the Mac app. */
function TryIt({ name, label }: { name: string; label: string }) {
  const href = built.get(name);
  return href ? (
    <Link href={href} className={styles.cardNote}>
      {label}
    </Link>
  ) : (
    <span className={styles.badge}>Coming in the Mac app</span>
  );
}

export function LandingPage() {
  return (
    <div id="top" className={styles.landing}>
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerRow}`}>
          <a href="#top" className={styles.brand} aria-label="HelperUtils home">
            <Wordmark />
          </a>
          <nav aria-label="Main" className={styles.nav}>
            <a href="#how" className={styles.navLink}>
              How it works
            </a>
            <a href="#tools" className={styles.navLink}>
              Tools
            </a>
            <a href="#private" className={styles.navLink}>
              Privacy
            </a>
            <a href="#get" className={`${styles.primary} ${styles.small}`}>
              Get HelperUtils
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className={`${styles.wrap} ${styles.hero}`}>
          <div className={styles.heroText}>
            <div className={styles.appIcon}>
              <svg width="62" height="62" viewBox="0 0 96 96" aria-hidden="true">
                <path
                  d="M15.4 83V16.1H28.6V46.6L26.7 46.7Q27.9 42.2 30.3 39.6Q32.8 36.9 36 35.8Q39.1 34.7 42.3 34.7Q50.5 34.7 55 39.3Q59.6 43.8 59.6 51.8V83H46.3V56.7Q46.3 51.2 44.4 48.7Q42.4 46.1 38.2 46.1Q33.4 46.1 31 49.6Q28.6 53.1 28.6 60.6V83Z"
                  fill="#eceef5"
                />
                <circle cx="72.1" cy="74.5" r="8.5" fill="#ff9e64" />
              </svg>
            </div>
            <h1 className={styles.title}>Copy. Press. See the answer.</h1>
            <p className={styles.lead}>
              A tiny Mac app with 250 developer tools. Copy a JWT, some JSON or a timestamp, press
              one shortcut, and HelperUtils works out what it is and shows the answer. Nothing
              leaves your Mac.
            </p>
            <div className={styles.actions}>
              <a href="#get" className={styles.primary}>
                {DOWNLOAD}
                Mac app: coming soon
              </a>
              <Link href={WORKBENCH_PATH} className={styles.secondary}>
                Try it in your browser
              </Link>
            </div>
            <p className={styles.fine}>
              Free and open source. For Apple silicon Macs, macOS 15 or later.
            </p>
          </div>
          <HeroDemo />
        </section>

        <section id="how" className={`${styles.wrap} ${styles.steps}`}>
          <div>
            <h3>Copy anything</h3>
            <p>
              A token from a log, an API response, a cron line, a color. Whatever you were looking
              at.
            </p>
          </div>
          <div>
            <h3>Press the shortcut</h3>
            <p>From any app. HelperUtils reads what you copied and picks the right tool for it.</p>
          </div>
          <div>
            <h3>See the answer</h3>
            <p>Copy the result back, or type a few letters to switch to any of the 250 tools.</p>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.section}`}>
          <h2 className={styles.heading}>No browser detour</h2>
          <p className={styles.intro}>
            Small jobs shouldn&apos;t mean opening a browser, searching, skipping ads and pasting
            into a stranger&apos;s website. HelperUtils sits in your menu bar and answers in place.
          </p>
          <div className={styles.cards}>
            <article className={`${styles.card} ${styles.wide}`}>
              <div>
                <h3>See which fields changed</h3>
                <p>Compare two API responses, even when the keys are in a different order.</p>
                <TryIt name="JSON diff" label="Try JSON diff in your browser" />
              </div>
              <div className={`${styles.mono} ${styles.example} ${styles.diff}`}>
                <div>
                  {"{\n"}
                  {'  "plan": "team",\n'}
                  <span className={styles.removed}>{'− "seats": 5,\n'}</span>
                  {'  "active": true\n}'}
                </div>
                <div>
                  {"{\n"}
                  {'  "active": true,\n'}
                  {'  "plan": "team",\n'}
                  <span className={styles.added}>{'+ "seats": 8\n'}</span>
                  {"}"}
                </div>
              </div>
            </article>
            <article className={`${styles.card} ${styles.narrow}`}>
              <div>
                <h3>Read a color every way</h3>
                <p>Copy one format and get the others.</p>
                <TryIt
                  name="Color converter (HEX / RGB / HSL / OKLCH)"
                  label="Try the color converter in your browser"
                />
              </div>
              <div className={styles.swatch}>
                <dl className={styles.mono}>
                  <dt>HEX</dt>
                  <dd>#93ABFF</dd>
                  <dt>RGB</dt>
                  <dd>147 171 255</dd>
                  <dt>HSL</dt>
                  <dd>227 100% 79%</dd>
                </dl>
              </div>
            </article>
          </div>
          <div className={styles.cards}>
            <article className={`${styles.card} ${styles.narrow}`}>
              <div>
                <h3>Find what you can&apos;t see</h3>
                <p>Zero-width characters and lookalike letters, shown where they hide.</p>
                <TryIt name="Zero-width character detector" label="Try it in your browser" />
              </div>
              <div className={`${styles.mono} ${styles.example}`}>
                <div>
                  user<span className={styles.hidden}>U+200B</span>_id
                </div>
                <div className={styles.found}>1 zero-width space, after character 4</div>
              </div>
            </article>
            <article className={`${styles.card} ${styles.wide}`}>
              <div>
                <h3>Copy a response, get the types</h3>
                <p>Ten languages, from TypeScript to Dart.</p>
                <TryIt name="JSON → TypeScript" label="Try JSON → TypeScript in your browser" />
              </div>
              <TypeTabs />
            </article>
          </div>
        </section>

        <section id="private" className={styles.private}>
          <div className={styles.wrap}>
            <h2 className={styles.privateHeading}>Your tokens stay yours</h2>
            <p className={`${styles.lead} ${styles.intro}`}>
              Tokens, API responses, logs and config files are often private. Most people can&apos;t
              tell whether a website keeps what they paste. HelperUtils never opens a network
              connection, so the question never comes up.
            </p>
            <ul className={styles.promises}>
              {PROMISES.map(([title, text]) => (
                <li key={title}>
                  {CHECK}
                  <b>{title}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="tools" className={styles.tools}>
          <div className={`${styles.wrap} ${styles.center}`}>
            <h2 className={styles.heading}>250 tools, one shortcut</h2>
            <p className={styles.intro}>
              25 groups of ten, from everyday JSON to certificates. You don&apos;t need to know
              which one you need. The {manifests.length} that are ready open in your browser.
            </p>
          </div>
          <ToolCloud tools={tools} rows={cloudRows()} suggestUrl={SUGGEST} />
        </section>

        <section id="get" className={`${styles.wrap} ${styles.section}`}>
          <div className={styles.get}>
            <div className={styles.getText}>
              <h2 className={styles.heading}>Get HelperUtils for Mac</h2>
              <p className={styles.lead}>
                All 250 tools in one small app. Free, open source, and no account to make.
              </p>
              <span className={styles.soon}>
                {DOWNLOAD}
                Coming soon
              </span>
              <p className={styles.fine}>
                Apple silicon, macOS 15 or later. <a href={GITHUB}>Follow it on GitHub</a>
              </p>
            </div>
            <div className={styles.getPicture} aria-hidden="true">
              <div className={styles.mock}>
                <div className={styles.mockSearch}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#a6abbd"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="M16 16l4.5 4.5" />
                  </svg>
                  <span>
                    json
                    <span className={styles.caret} />
                  </span>
                </div>
                <ul className={styles.mockList}>
                  {MOCK.map(([name, group]) => (
                    <li key={name}>
                      <span>{name}</span>
                      <span>{group}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.web}`}>
          <div>
            <h2>The HelperUtils workbench</h2>
            <p>
              Use it in your browser: {manifests.length} tools today, with tabs, side by side and a
              command bar (⌘K). Install it as an app and it keeps working offline.
            </p>
          </div>
          <Link href={WORKBENCH_PATH} className={styles.secondary}>
            Open the workbench
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.wrap} ${styles.footerRow}`}>
          <span>HelperUtils · Free and open source (MIT)</span>
          <span className={styles.footerLinks}>
            <a href={GITHUB}>GitHub</a>
            <a href="#private">Privacy</a>
            <a href="#tools">All tools</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
