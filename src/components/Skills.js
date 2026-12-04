import React, { useMemo, useState } from 'react';
import SectionHeader from './SectionHeader';
import Card from './Card';

const skillCategories = [
  {
    title: 'Languages',
    tags: ['Coding', 'Systems'],
    items: ['C++ (game telemetry plugins)', 'Rust (background clients)', 'Python (FastAPI backends)', 'JavaScript / React', 'Java', 'PHP'],
  },
  {
    title: 'Web, Cloud & Backend',
    tags: ['Web', 'Cloud', 'Coding'],
    items: [
      'React front ends',
      'Cloudflare Workers, D1, and R2',
      'FastAPI services',
      'Discord bots as product interfaces',
      'Server-side validation and anti-cheat checks',
    ],
  },
  {
    title: 'AI, Voice & Data Viz',
    tags: ['AI', 'Web', 'Coding'],
    items: [
      'Local speech-to-text, LLM, and text-to-speech pipelines',
      'Running models on consumer GPUs',
      'D3 and map projections',
      'Session scoring and analytics',
    ],
  },
  {
    title: 'Operating Systems & Environments',
    tags: ['Linux', 'Systems'],
    items: [
      'Advanced Linux configuration and system administration (CachyOS, Ubuntu)',
      'VR on Linux with WiVRn, no SteamVR',
      'Windows 11',
    ],
  },
  {
    title: 'Hardware Architecture',
    tags: ['Hardware', 'Systems'],
    items: [
      'Custom PC assembly and configuration',
      'AMD Ryzen 7 9700X, RTX 5070 Ti, Samsung 990 Evo Plus SSDs',
      'Hardware repair and diagnostics',
    ],
  },
  {
    title: 'Logistics & Spatial Planning',
    tags: ['Planning'],
    items: ['Traffic pattern analysis', 'Civil road design intuition', 'Logistics management'],
  },
  {
    title: 'Audio/Visual Configuration',
    tags: ['Hardware', 'Audio'],
    items: [
      'Complex hardware setups',
      'Quadraphonic audio routing',
      'High-end sim racing peripheral integration',
    ],
  },
];

function Skills() {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');
  const normalizedQuery = query.trim().toLowerCase();

  const tags = useMemo(() => {
    const tagSet = new Set();
    skillCategories.forEach((category) => {
      category.tags.forEach((tag) => tagSet.add(tag));
    });
    return ['All', ...Array.from(tagSet)];
  }, []);

  const tagFilteredSkills = useMemo(() => {
    return skillCategories.filter((category) => {
      const matchesTag = activeTag === 'All' || category.tags.includes(activeTag);
      return matchesTag;
    });
  }, [activeTag]);

  const filteredSkills = useMemo(() => {
    return tagFilteredSkills.filter((category) => {
      const matchesText =
        normalizedQuery.length === 0 ||
        category.title.toLowerCase().includes(normalizedQuery) ||
        category.items.some((item) => item.toLowerCase().includes(normalizedQuery));

      return matchesText;
    });
  }, [normalizedQuery, tagFilteredSkills]);

  const noSearchResults = normalizedQuery.length > 0 && filteredSkills.length === 0;
  const visibleSkills = noSearchResults ? tagFilteredSkills : filteredSkills;

  return (
    <section id="skills" className="section skills">
      <div className="container">
        <SectionHeader title="The Arsenal" subtitle="Skills" />
        <div className="filter-toolbar" aria-label="Skill filters">
          <input
            className="filter-input"
            type="search"
            placeholder="Search skills (Rust, Cloudflare, Linux...)"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="tag-row">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tag-chip ${activeTag === tag ? 'active' : ''}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        <div className="skills-grid">
          {visibleSkills.map((category) => (
            <Card key={category.title} title={category.title} className="interactive-card reveal">
              <ul className="skill-list">
                {category.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="skill-tag-list" aria-label="Category tags">
                {category.tags.map((tag) => (
                  <span key={`${category.title}-${tag}`} className="mini-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
        {noSearchResults && (
          <p className="filter-empty">No skills match that search. Showing available skills for this tag.</p>
        )}
      </div>
    </section>
  );
}

export default Skills;
