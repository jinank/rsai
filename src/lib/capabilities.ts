// The nine things people can make with Rethinksoft. Each one gets its own page
// (src/pages/<slug>.astro) built from CapabilityPage.astro.

export type Capability = {
  slug: string;
  label: string;
  /** SVG path data, drawn on a 24x24 grid with a 1.6 stroke. */
  icon: string;
  title: string;
  lede: string;
  placeholder: string;
  ideas: { title: string; text: string }[];
  steps: string[];
  features: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  /** Where the primary call to action goes. */
  cta: { label: string; href: string };
};

const startHref = (slug: string) => `/start?make=${slug}`;

export const capabilities: Capability[] = [
  {
    slug: 'websites',
    label: 'Websites',
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z',
    title: 'A website that sells from day one',
    lede: 'Pick a starter, shape the sections around your business, and publish. You never touch code.',
    placeholder: 'A booking site for my yoga studio in Pune, with class times and a members page',
    ideas: [
      { title: 'Studio portfolio', text: 'Selected work, an identity study and a contact form for a small design studio.' },
      { title: 'Local services', text: 'Prices, service areas and a quote request for a plumbing or cleaning business.' },
      { title: 'Product launch', text: 'A one-page launch site with a waitlist and a short demo video.' },
      { title: 'Sports club', text: 'Fixtures, results and match reports for a weekend league.' },
    ],
    steps: ['Describe the site, or start from a template', 'Edit your brand, sections and copy in the studio', 'Download the HTML, or let us host it on your domain'],
    features: [
      { title: 'Starters for real businesses', text: 'Begin from a layout that already has the pages a customer expects, then make it yours.' },
      { title: 'Live preview while you edit', text: 'Every change to colour, copy or sections shows on the page as you make it.' },
      { title: 'Your domain, managed hosting', text: 'Paid plans include hosting, updates and your own domain, so you never run a server.' },
      { title: 'Take payments with Stripe', text: 'Connect your own Stripe account. Customer payments go straight to you.' },
    ],
    faqs: [
      { q: 'Can I start from one of your templates?', a: 'Yes. Open any starter in the studio, then change the name, colours and sections to fit your business.' },
      { q: 'Do I own the website?', a: 'Yes. On the free plan you download the HTML. On paid plans we host it on your domain and you keep all customer revenue.' },
      { q: 'Do I need to know how to code?', a: 'No. Everything is edited visually in the studio.' },
    ],
    cta: { label: 'Open the studio', href: '/studio' },
  },
  {
    slug: 'slides',
    label: 'Slides',
    icon: 'M3.5 4h17M5 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4M12 15v3m-4 3 4-3 4 3',
    title: 'Decks that make the case for you',
    lede: 'Turn a rough outline into a clean, on-brand presentation for investors, clients or your team.',
    placeholder: 'A 10-slide seed pitch for a meal-prep delivery startup',
    ideas: [
      { title: 'Investor pitch', text: 'Problem, market, traction and the ask in ten tight slides.' },
      { title: 'Client proposal', text: 'Scope, timeline and pricing laid out so a buyer can say yes.' },
      { title: 'Quarterly review', text: 'What shipped, what moved and what comes next for your team.' },
      { title: 'Sales one-pager', text: 'A single slide that explains your offer in thirty seconds.' },
    ],
    steps: ['Describe the talk and who will hear it', 'Review the outline and swap in your numbers', 'Export to PowerPoint or PDF'],
    features: [
      { title: 'Structure first', text: 'You approve the story before any slide is designed, so the deck argues one thing well.' },
      { title: 'Your brand on every slide', text: 'Colours, type and logo stay consistent from the title slide to the appendix.' },
      { title: 'Charts from your data', text: 'Paste a table and get a chart that reads at the back of the room.' },
      { title: 'Exports that open anywhere', text: 'Download as PowerPoint or PDF and present from any laptop.' },
    ],
    faqs: [
      { q: 'Can I edit the deck afterwards?', a: 'Yes. The PowerPoint file is fully editable.' },
      { q: 'Can I use my company template?', a: 'Yes. Share your template or brand colours in the brief and we follow them.' },
      { q: 'How long does a deck take?', a: 'Most first drafts are ready the same day.' },
    ],
    cta: { label: 'Start a deck', href: startHref('slides') },
  },
  {
    slug: 'chat',
    label: 'Chat',
    icon: 'M7 4h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-4l-5 4v-4H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Zm2 6.5v1m6-1v1',
    title: 'An assistant that knows your business',
    lede: 'Ask questions about your product, customers and numbers, and get answers you can act on.',
    placeholder: 'Which of my customers have not ordered in 60 days, and what should I send them?',
    ideas: [
      { title: 'Customer replies', text: 'Draft friendly answers to support emails in your own tone.' },
      { title: 'Pricing check', text: 'Compare your plans with three competitors and spot the gaps.' },
      { title: 'Weekly summary', text: 'Turn a week of sales notes into five lines for your team.' },
      { title: 'Launch checklist', text: 'Everything to do before your product goes live, in order.' },
    ],
    steps: ['Ask in plain words', 'Add files or links for context', 'Turn any answer into a doc, deck or task'],
    features: [
      { title: 'Grounded in your files', text: 'Answers draw on the documents and data you share, not guesses.' },
      { title: 'Keeps the thread', text: 'Pick up a conversation tomorrow without explaining it again.' },
      { title: 'From answer to output', text: 'Ask for the answer as a slide, a website section or an email draft.' },
      { title: 'Works across your projects', text: 'Use the same assistant for your website copy, your deck and your launch plan.' },
    ],
    faqs: [
      { q: 'What can I ask?', a: 'Anything about running your business: customers, pricing, copy, planning and research.' },
      { q: 'Can it read my files?', a: 'Yes. Attach documents or spreadsheets and ask about them.' },
      { q: 'Can it write in my voice?', a: 'Yes. Share a few things you have written and ask it to match them.' },
    ],
    cta: { label: 'Ask a question', href: startHref('chat') },
  },
  {
    slug: 'videos',
    label: 'Videos',
    icon: 'M4 6h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm12 4.5 5-3v9l-5-3',
    title: 'Short videos that explain what you sell',
    lede: 'Product demos, launch trailers and social clips, made from your script, photos or screen recordings.',
    placeholder: 'A 30-second launch video for my invoicing app, upbeat, with captions',
    ideas: [
      { title: 'Launch trailer', text: 'Thirty seconds that shows the product and ends on your offer.' },
      { title: 'How-to clip', text: 'A short walkthrough of one feature, captioned for silent viewing.' },
      { title: 'Customer story', text: 'Photos and a quote cut into a one-minute testimonial.' },
      { title: 'Memory film', text: 'Family photos turned into a keepsake video with music.' },
    ],
    steps: ['Share the script, photos or recordings', 'Choose a length and format for each channel', 'Review the cut and download'],
    features: [
      { title: 'Sized for every channel', text: 'Vertical for Reels and Shorts, wide for your website and YouTube.' },
      { title: 'Captions included', text: 'Most social video plays muted, so every clip ships with readable captions.' },
      { title: 'Made from what you have', text: 'Start from photos, a screen recording or a few lines of script.' },
      { title: 'Changes before the final cut', text: 'Review a draft and ask for changes before the final export.' },
    ],
    faqs: [
      { q: 'Do I need footage?', a: 'No. Photos, screenshots or a script are enough to start.' },
      { q: 'Which formats do I get?', a: 'MP4 files sized for the channels you choose.' },
      { q: 'Can you turn photos into a film?', a: 'Yes. See our Photo to Video packages for memory films.' },
    ],
    cta: { label: 'Start a video', href: '/photo-to-video' },
  },
  {
    slug: 'canvas',
    label: 'Canvas',
    icon: 'M4 4h16v12H4zM9 20l3-4 3 4M9.5 8.5l2.2 2.5 1.6-1.5 2.2 2.5',
    title: 'One board for every idea',
    lede: 'Lay out plans, flows and mood boards on an open canvas, then turn the board into real work.',
    placeholder: 'Map the customer journey for my subscription coffee box',
    ideas: [
      { title: 'Customer journey', text: 'From first visit to repeat order, with the drop-off points marked.' },
      { title: 'Mood board', text: 'Colours, type and reference images for a new brand.' },
      { title: 'Launch plan', text: 'Every task for the next six weeks on one wall.' },
      { title: 'Site map', text: 'The pages your website needs and how they connect.' },
    ],
    steps: ['Describe what you want to map', 'Move, group and connect the pieces', 'Turn the board into a site, deck or plan'],
    features: [
      { title: 'Room to think', text: 'An open board for notes, images and arrows, without a fixed template.' },
      { title: 'Structure on request', text: 'Ask for a flow, a timeline or a grid and the board arranges itself.' },
      { title: 'Share for comments', text: 'Send a link so partners can leave notes in place.' },
      { title: 'From board to build', text: 'A finished site map becomes the starting point for your website.' },
    ],
    faqs: [
      { q: 'Is it a whiteboard?', a: 'Yes, with the option to turn what you draw into a website, deck or plan.' },
      { q: 'Can others see my board?', a: 'Only people you share the link with.' },
      { q: 'Can I export it?', a: 'Yes, as an image or PDF.' },
    ],
    cta: { label: 'Open a canvas', href: startHref('canvas') },
  },
  {
    slug: 'agent-skills',
    label: 'Agent Skills',
    icon: 'M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z',
    title: 'Teach the assistant how you work',
    lede: 'Package a repeat task, such as a weekly report or a client brief, as a skill you can run in one step.',
    placeholder: 'Every Monday, summarise last week’s orders and email the top five products',
    ideas: [
      { title: 'Weekly report', text: 'Pull the numbers, write the summary and format it the same way every week.' },
      { title: 'Brand voice', text: 'Rewrite any draft so it sounds like your company.' },
      { title: 'Client onboarding', text: 'Turn a signed proposal into a welcome pack and first tasks.' },
      { title: 'Website audit', text: 'Check a page for speed, copy and search basics.' },
    ],
    steps: ['Describe the task and show one good example', 'Test the skill on real work', 'Run it whenever you need it'],
    features: [
      { title: 'Built from your example', text: 'Show one finished piece of work and the skill learns the pattern.' },
      { title: 'Same result every time', text: 'A skill follows your steps, so the tenth report matches the first.' },
      { title: 'Ready-made skills', text: 'Start from our guide to Claude skills for websites and adapt it.' },
      { title: 'Share with your team', text: 'Everyone runs the same skill, so the work stays consistent.' },
    ],
    faqs: [
      { q: 'What is a skill?', a: 'A saved set of instructions and examples that does one task the way you like it done.' },
      { q: 'Do I need to write code?', a: 'No. You describe the task in plain words and give an example.' },
      { q: 'Are there skills I can start from?', a: 'Yes. See our guide to Claude skills for websites in Free tools.' },
    ],
    cta: { label: 'Build a skill', href: '/tools/claude-website-skills' },
  },
  {
    slug: 'plugins',
    label: 'Plugins',
    icon: 'M9 7V3m6 4V3M7 7h10v4a5 5 0 0 1-10 0V7Zm5 9v5',
    title: 'Connect the tools you already use',
    lede: 'Plug in Stripe, Google Workspace, Slack and more, so your site and assistant work with your real data.',
    placeholder: 'When someone pays on Stripe, add them to my Google Sheet and post in Slack',
    ideas: [
      { title: 'Payments', text: 'Stripe checkout on your site, with receipts sent automatically.' },
      { title: 'Spreadsheets', text: 'New signups land in a Google Sheet as they arrive.' },
      { title: 'Team alerts', text: 'A Slack message for every new order or enquiry.' },
      { title: 'Calendar', text: 'Bookings from your site appear in your calendar.' },
    ],
    steps: ['Choose the tools to connect', 'Sign in to each one securely', 'Decide what happens when something changes'],
    features: [
      { title: 'Your accounts, your data', text: 'You sign in to each tool yourself. We never see your passwords.' },
      { title: 'Stripe Connect built in', text: 'Payments go straight to your Stripe account.' },
      { title: 'Simple rules', text: 'When this happens, do that. No code required.' },
      { title: 'Turn off any time', text: 'Disconnect a tool in one click and the data flow stops.' },
    ],
    faqs: [
      { q: 'Which tools can I connect?', a: 'Stripe today, with Google Workspace and Slack on request. Tell us what you use.' },
      { q: 'Is it secure?', a: 'You authorise each tool with its own sign-in. We do not store your passwords.' },
      { q: 'Can I ask for a new plugin?', a: 'Yes. Share your requirements and we will tell you what is possible.' },
    ],
    cta: { label: 'Request a plugin', href: startHref('plugins') },
  },
  {
    slug: 'carousel',
    label: 'Carousel',
    icon: 'M9 5h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM4.5 7.5v9M19.5 7.5v9',
    title: 'Swipeable posts people save',
    lede: 'Turn a blog post, a tip or a product update into a set of slides for LinkedIn and Instagram.',
    placeholder: 'Five tips for first-time founders, as a LinkedIn carousel in my brand colours',
    ideas: [
      { title: 'Tips list', text: 'Five practical tips, one per slide, with a clear last-slide ask.' },
      { title: 'Before and after', text: 'Show the change your product makes in two frames.' },
      { title: 'Product update', text: 'Three new features, each with a screenshot and one line.' },
      { title: 'Case study', text: 'Problem, approach and result for one happy customer.' },
    ],
    steps: ['Paste the text or link you want to repurpose', 'Pick the platform and slide count', 'Download the slides as images or PDF'],
    features: [
      { title: 'Sized for each platform', text: 'Square for Instagram, portrait PDF for LinkedIn.' },
      { title: 'Reads at thumb speed', text: 'Large type and one idea per slide, so people keep swiping.' },
      { title: 'On brand', text: 'Your colours, fonts and logo on every slide.' },
      { title: 'Reuse what you wrote', text: 'Start from an article or website section you already have.' },
    ],
    faqs: [
      { q: 'Which platforms are supported?', a: 'LinkedIn, Instagram and any channel that takes images or PDF.' },
      { q: 'How many slides can I make?', a: 'Usually five to ten. Tell us what you need.' },
      { q: 'Can I edit the text?', a: 'Yes. Ask for changes before you download.' },
    ],
    cta: { label: 'Make a carousel', href: startHref('carousel') },
  },
  {
    slug: 'app-builder',
    label: 'App Builder',
    icon: 'm8 7-5 5 5 5m8-10 5 5-5 5',
    title: 'Software you can sell, without hiring a team',
    lede: 'Choose a proven app, put your brand on it and launch. We run the hosting, updates and security.',
    placeholder: 'A booking and payments app for independent driving instructors',
    ideas: [
      { title: 'Sales CRM', text: 'A pipeline for small teams, from first enquiry to signed deal.' },
      { title: 'Jobs tracker', text: 'Applications, interviews and offers in one place.' },
      { title: 'Client portal', text: 'Files, invoices and updates for each of your customers.' },
      { title: 'Booking app', text: 'Online scheduling with reminders and payments.' },
    ],
    steps: ['Pick an app or describe your own', 'Add your brand, price and domain', 'Launch and start taking customers'],
    features: [
      { title: 'Proven products', text: 'Start from apps we have researched, with a known market.' },
      { title: 'Fully managed', text: 'Hosting, maintenance, monitoring and security are handled for you.' },
      { title: 'Your brand and price', text: 'Sell under your own name and keep 100% of customer revenue.' },
      { title: 'Launch support', text: 'A clear plan to connect payments, publish and find your first customers.' },
    ],
    faqs: [
      { q: 'Do I need to code?', a: 'No. We manage the technology and you run the business.' },
      { q: 'Can I see which apps are available?', a: 'Yes. Browse apps to see each product and who it is for.' },
      { q: 'How much does it cost?', a: 'Launch is $499 a year for one software business. Portfolio is $999 a year for up to three.' },
    ],
    cta: { label: 'Browse apps', href: '/opportunities' },
  },
];

export const getCapability = (slug: string) => capabilities.find(item => item.slug === slug);
