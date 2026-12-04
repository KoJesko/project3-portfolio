import React, { useState } from 'react';
import SectionHeader from './SectionHeader';

const aboutPanels = [
  {
    title: 'Background',
    content:
      'I am a software engineer, a Computer Science graduate student at Pace University, and a hardline advocate for Free and Open-Source Software (FOSS) and the Right to Repair. I fix my own devices, build custom rigs from the ground up, and configure my environments exactly how I want them.',
  },
  {
    title: 'Education',
    content:
      'MS in Computer Science (online), Pace University, expected August 2027. BS in Computer Science, Pace University, May 2026, magna cum laude.',
  },
  {
    title: 'How I Build',
    content:
      'I value the traditional fundamentals of engineering, but I constantly look for optimizations that move systems forward. My workflow is practical and direct: understand constraints, reduce noise, and ship reliable solutions.',
  },
  {
    title: 'Outside The Terminal',
    content:
      'When I am not writing code or tuning Linux, I am usually gaming or playing electric bass. Across projects and communities, I am known as KoJesko.',
  },
];

const values = [
  { label: 'FOSS first', detail: 'If I can read the source, I can trust it. Or fix it.' },
  { label: 'Right to Repair', detail: 'I own my hardware, so I open it up.' },
  { label: 'Local by default', detail: 'Intentioned runs its models on your own GPU, not someone else\'s cloud.' },
  { label: 'Ship it', detail: 'Alpha, beta, in progress: it goes out the door and gets better in public.' },
];

function About() {
  const [openIndex, setOpenIndex] = useState(0);

  const handleToggle = (index) => {
    setOpenIndex((prevIndex) => (prevIndex === index ? -1 : index));
  };

  return (
    <section id="about" className="section about">
      <div className="container">
        <SectionHeader title="About Me" subtitle="The Unfiltered Version" />
        <div className="values-row reveal">
          {values.map((value) => (
            <div key={value.label} className="value-pill">
              <strong>{value.label}</strong>
              <span>{value.detail}</span>
            </div>
          ))}
        </div>
        <div className="accordion reveal" role="presentation">
          {aboutPanels.map((panel, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={panel.title} className={`accordion-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="accordion-trigger"
                  onClick={() => handleToggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={`about-panel-${index}`}
                >
                  <span>{panel.title}</span>
                  <span className="accordion-symbol">{isOpen ? '−' : '+'}</span>
                </button>
                <div
                  id={`about-panel-${index}`}
                  className="accordion-panel"
                  hidden={!isOpen}
                >
                  <p>{panel.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default About;
