import { defineConfig } from 'vitepress';

const g = (text: string, items: [string, string][], collapsed = false) => ({ text, collapsed, items: items.map(([text, link]) => ({ text, link })) });
const sidebar = [
  g('Start', [['Overview', '/'], ['Getting started', '/getting-started'], ['Concepts', '/concepts'], ['Pokki vs Claude artifacts', '/vs-claude-artifacts']]),
  g('For agents', [
    ['Agent quickstart', '/agents/quickstart'], ['CLI reference', '/cli'], ['Review loop', '/agents/review-loop'], ['Token efficiency', '/agents/token-efficiency'],
    ['AGENTS.md snippet', '/agents/agents-md-snippet'], ['HTTP API', '/http-api'], ['MCP connector', '/mcp'], ['Webhooks', '/webhooks'], ['Page runtime', '/page-runtime'],
  ]),
  g('Kinds', [
    ['All kinds', '/kinds/'], ['Canvas', '/kinds/canvas'], ['Doc', '/kinds/doc'], ['Sheet', '/kinds/sheet'], ['Slides', '/kinds/slides'], ['App', '/kinds/app'],
    ['Dashboard', '/kinds/dashboard'], ['Review', '/kinds/review'], ['Board', '/kinds/board'], ['Form', '/kinds/form'], ['Design system', '/kinds/design-system'],
  ]),
  g('For people', [
    ['The web app', '/web-app'], ['Sharing and access', '/sharing-and-access'], ['Workspaces', '/workspaces'], ['Design systems', '/design-systems'],
    ['Keyboard shortcuts', '/keyboard-shortcuts'], ['Account and plans', '/account-and-plans'],
  ]),
  g('Trust and operations', [
    ['Privacy and security', '/privacy-and-security'], ['Tracking plan', '/tracking-plan'], ['Self-hosting', '/self-hosting'], ['Troubleshooting', '/troubleshooting'], ['FAQ', '/faq'],
  ]),
];

export default defineConfig({
  title: 'Pokki docs',
  description: 'Open-source live pages for any coding agent: CLI, kinds, HTTP API, MCP, self-hosting.',
  cleanUrls: true,
  lastUpdated: false,
  srcExclude: ['node_modules/**', 'benchmarks/**'],
  head: [['link', { rel: 'icon', href: '/favicon.svg' }]],
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'Pokki',
    nav: [
      { text: 'Agents', link: '/agents/quickstart' },
      { text: 'CLI', link: '/cli' },
      { text: 'Kinds', link: '/kinds/' },
      { text: 'pokki.me', link: 'https://pokki.me' },
    ],
    sidebar,
    search: { provider: 'local' },
    outline: [2, 3],
    socialLinks: [{ icon: 'github', link: 'https://github.com/uripg/artifacts-for-all' }],
    editLink: { pattern: 'https://github.com/uripg/artifacts-for-all/edit/master/apps/docs/:path', text: 'Edit this page' },
    footer: { message: 'MIT licensed. Machine-readable: /llms.txt and /llms-full.txt', copyright: 'Pokki' },
  },
});
