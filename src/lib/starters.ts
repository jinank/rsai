import { opportunities } from './opportunities';

const ideas = [
  ['Custom Portfolio', 'Websites', 'Selected work', 'Identity study', 'Editorial design', 'Digital experiences'],
  ['Cricket Live', 'Websites', 'Scores and news', 'Match centre', 'Fixtures', 'Latest stories'],
  ['Sales CRM', 'Business', 'Sales pipeline', 'New enquiries', 'In discussion', 'Proposals sent'],
  ['Auto Jobs Tracker', 'Careers', 'My applications', 'Saved roles', 'Applied', 'Interviews'],
  ['LinkedIn Outreach', 'Business', 'Outreach planner', 'Contacts', 'Draft introductions', 'Follow ups'],
  ['Google Maps AI', 'Tools', 'Local discovery', 'Saved places', 'Neighbourhoods', 'Trip notes'],
  ['Website Generator', 'Websites', 'Website studio', 'Reference site', 'Page structure', 'Brand settings'],
  ['Lost and Found', 'Tools', 'Community noticeboard', 'Lost items', 'Found nearby', 'Claim requests'],
  ['Copilot Tips', 'Tools', 'Developer notebook', 'Editor shortcuts', 'Prompt recipes', 'Saved tips'],
  ['Free Short Video Editor', 'Tools', 'Editing studio', 'Media library', 'Timeline', 'Exports'],
  ['Website SEO Helper', 'Business', 'Marketing overview', 'Page audits', 'Content plan', 'Search performance'],
  ['Jobs Finder', 'Careers', 'Explore opportunities', 'Open roles', 'Saved searches', 'Companies'],
  ['Software Factory', 'Business', 'Business workspace', 'My tools', 'Products', 'Customers'],
];

export const starters = [
  ...ideas.map(([name, category, headline, ...sections]) => ({
    slug: name.toLowerCase().replaceAll(' ', '-'), name, category, headline, sections,
  })),
  ...opportunities.map(({slug, name, category, summary}) => ({
    slug, name, category: 'Catalog', headline: category, sections: [summary, 'Projects', 'Activity'],
  })),
];

export function starterHtml(name: string, headline: string, sections: string[], accent: string) {
  const escape = (value: string) => value.replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
  const color = /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#384b38';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(name)}</title>
  <style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;color:#202321;background:#faf9f6}header,main{padding:24px 6%}header{border-bottom:1px solid #ddd;font-weight:650}h1{max-width:16ch;font:clamp(40px,8vw,92px)/1 Georgia,serif;letter-spacing:-.05em;color:${color};margin:7% 0}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px}article{padding:22px;background:white;border-top:3px solid ${color}}small{color:#666}</style>
  <header>${escape(name)}</header><main><h1>${escape(headline)}</h1><section>${sections.map((s,i)=>`<article><small>0${i+1}</small><h2>${escape(s)}</h2></article>`).join('')}</section></main></html>`;
}
