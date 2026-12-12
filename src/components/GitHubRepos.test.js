import { summarizeReadme } from './GitHubRepos';

test('drops headings, badges, comments and HTML tags', () => {
  const md = [
    '# my-repo',
    '<!-- hidden note -->',
    '[![CI](https://img.shields.io/badge.svg)](https://ci.example)',
    '<p align="center"><b>Fast</b> &amp; small.</p>',
    'See the [docs](https://docs.example) for more.',
  ].join('\n');
  expect(summarizeReadme(md)).toBe('Fast & small. See the docs for more.');
});

test('nested tag fragments cannot reassemble into markup', () => {
  const out = summarizeReadme('<scr<b>ipt>alert(1)</scr</b>ipt> <!<!---->-- x -->');
  expect(out).not.toMatch(/<script|<!--/i);
});

test('drops fenced code blocks', () => {
  expect(summarizeReadme('Intro.\n```\n<div>code</div>\n```\nOutro.')).toBe('Intro. Outro.');
});

test('clips long text at a word boundary', () => {
  const out = summarizeReadme('word '.repeat(100));
  expect(out.length).toBeLessThanOrEqual(301);
  expect(out.endsWith('word…')).toBe(true);
});
