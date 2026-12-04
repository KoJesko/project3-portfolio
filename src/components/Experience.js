import React from 'react';
import SectionHeader from './SectionHeader';

const roles = [
  {
    title: 'Graduate Student Assistant',
    org: 'Pace University, Seidenberg School of CS & IS',
    dates: 'Aug 2026 – Present',
  },
  {
    title: 'SSUR Research Mentor',
    org: 'Pace University',
    dates: 'Jul 2026 – Present',
    description: 'Onboarding students onto the intentioned.tech project.',
  },
  {
    title: 'BS in Computer Science',
    org: 'Pace University · magna cum laude',
    dates: 'May 2026',
    milestone: true,
  },
];

function Experience() {
  return (
    <section id="experience" className="section experience">
      <div className="container">
        <SectionHeader title="Experience" subtitle="Where I Work" />
        <ol className="timeline">
          {roles.map((role) => (
            <li
              key={role.title}
              className={`timeline-item reveal ${role.milestone ? 'milestone' : ''}`}
            >
              <span className="timeline-marker" aria-hidden="true" />
              <div className="timeline-card">
                <span className="timeline-dates">{role.dates}</span>
                <h3>{role.title}</h3>
                <p className="timeline-org">{role.org}</p>
                {role.description && <p className="timeline-desc">{role.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Experience;
