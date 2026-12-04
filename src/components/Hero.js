import React, { useEffect, useState } from 'react';
import Button from './Button';

const ROLES = [
  'software engineer',
  'grad student at Pace',
  'FOSS + right-to-repair advocate',
  'Linux tinkerer',
  'truck sim nerd',
  'bass player',
];

// What the terminal card "prints". Every line is a fact from elsewhere on the page.
const TERMINAL_LINES = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: 'kojesko  (Ari Kotler)' },
  { kind: 'cmd', text: 'cat ~/now.txt' },
  { kind: 'out', text: '> building intentioned.tech' },
  { kind: 'out', text: '> MS CS @ Pace, Aug 2027' },
  { kind: 'out', text: '> mentoring SSUR researchers' },
  { kind: 'cmd', text: 'cat /etc/os-release | grep NAME' },
  { kind: 'out', text: 'NAME="CachyOS Linux"' },
  { kind: 'cmd', text: 'echo $PHILOSOPHY' },
  { kind: 'out', text: 'own your software. own your hardware.' },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Cycles through ROLES with a typewriter effect. Static text if motion is reduced. */
function useTypedRole() {
  const [text, setText] = useState(prefersReducedMotion() ? ROLES[0] : '');
  const [roleIndex, setRoleIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const full = ROLES[roleIndex];
    let delay = deleting ? 35 : 70;
    if (!deleting && text === full) delay = 1800;
    if (deleting && text === '') delay = 300;

    const timer = setTimeout(() => {
      if (!deleting && text === full) {
        setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setRoleIndex((i) => (i + 1) % ROLES.length);
      } else {
        setText(full.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [text, deleting, roleIndex]);

  return text;
}

/** Reveals the terminal lines one at a time. */
function useRevealedLines(total) {
  const [count, setCount] = useState(prefersReducedMotion() ? total : 0);
  useEffect(() => {
    if (count >= total) return undefined;
    const timer = setTimeout(() => setCount((c) => c + 1), count === 0 ? 400 : 260);
    return () => clearTimeout(timer);
  }, [count, total]);
  return count;
}

function Hero() {
  const role = useTypedRole();
  const shown = useRevealedLines(TERMINAL_LINES.length);

  return (
    <section id="hero" className="hero">
      <div className="hero-grid">
        <div className="hero-content">
          <p className="hero-greeting">
            <span className="status-dot" aria-hidden="true" /> open to collaborate
          </p>
          <h1 className="hero-name">
            Ari Kotler
            <span className="hero-handle">a.k.a. KoJesko</span>
          </h1>
          <p className="hero-role" aria-live="off">
            <span className="hero-role-prefix">I'm a </span>
            <span className="hero-role-typed">{role}</span>
            <span className="caret" aria-hidden="true" />
          </p>
          <p className="hero-tagline">
            I build things I'd actually want to use: a local-first voice coach, a telemetry
            pipeline for truck sims, maps that pick the right projection for the job. I'd rather
            fix it than replace it, and I'd rather read the source than trust the brochure.
          </p>
          <div className="hero-buttons">
            <Button href="#projects">See the Work</Button>
            <Button href="#contact" variant="outline">Get in Touch</Button>
          </div>
          <ul className="hero-facts" aria-label="Quick facts">
            <li><strong>BS CS</strong><span>magna cum laude</span></li>
            <li><strong>6</strong><span>shipped &amp; in-flight projects</span></li>
            <li><strong>C++ · Rust · Python</strong><span>and whatever the job needs</span></li>
          </ul>
        </div>

        <div className="terminal" aria-label="About me, as a terminal session">
          <div className="terminal-bar">
            <span className="terminal-dot red" />
            <span className="terminal-dot yellow" />
            <span className="terminal-dot green" />
            <span className="terminal-title">kojesko@rig: ~</span>
          </div>
          <pre className="terminal-body">
            {TERMINAL_LINES.slice(0, shown).map((line, i) => (
              <div key={i} className={`terminal-line ${line.kind}`}>
                {line.kind === 'cmd' && <span className="terminal-prompt">$ </span>}
                {line.text}
              </div>
            ))}
            <div className="terminal-line cmd">
              <span className="terminal-prompt">$ </span>
              <span className="caret" aria-hidden="true" />
            </div>
          </pre>
        </div>
      </div>
      <a href="#about" className="scroll-cue" aria-label="Scroll to About">
        <span />
      </a>
    </section>
  );
}

export default Hero;
