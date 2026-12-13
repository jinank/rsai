(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const closeMenu = () => {
    if (!header || !navToggle) return;
    header.classList.remove('menu-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  };
  navToggle?.addEventListener('click', () => {
    const open = !header.classList.contains('menu-open');
    header.classList.toggle('menu-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  header?.querySelectorAll('nav a').forEach((link) => link.addEventListener('click', closeMenu));
  addEventListener('resize', () => { if (innerWidth > 960) closeMenu(); }, { passive: true });
  const updateScrollProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--scroll-progress', max > 0 ? Math.min(100, scrollY / max * 100) : 0);
  };
  updateScrollProgress();
  addEventListener('scroll', updateScrollProgress, { passive: true });

  if (!reducedMotion) {
    document.documentElement.classList.add('motion-ready');
    document.querySelectorAll('.decision-card, .how-card').forEach((surface) => {
      surface.addEventListener('pointermove', (event) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--mx', `${(event.clientX - rect.left) / rect.width * 100}%`);
        surface.style.setProperty('--my', `${(event.clientY - rect.top) / rect.height * 100}%`);
      });
    });
    const motionItems = [...document.querySelectorAll('.decision-card, .how-card')];
    const motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in'); motionObserver.unobserve(entry.target); } });
    }, { threshold: 0.16 });
    motionItems.forEach((item, index) => { item.style.setProperty('--delay', `${index % 3 * 90}ms`); motionObserver.observe(item); });
  }

  const search = document.querySelector('#app-search');
  const rows = [...document.querySelectorAll('.app-row')];
  const chips = [...document.querySelectorAll('.chip')];
  const scopeChips = [...document.querySelectorAll('.scope-chip')];
  const sort = document.querySelector('#directory-sort');
  const list = document.querySelector('#app-list');
  let category = 'all';
  let scope = 'all';
  const filter = () => {
    const query = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    const orderedRows = list ? [...list.querySelectorAll('.app-row')] : rows;
    orderedRows.forEach((row) => {
      const matchesText = !query || row.dataset.name.includes(query) || row.dataset.category.includes(query);
      const matchesCategory = category === 'all' || row.dataset.category === category;
      const matchesScope = scope === 'all' || row.dataset.scope === scope;
      row.hidden = !(matchesText && matchesCategory && matchesScope);
      if (!row.hidden) {
        visible++;
        const rank = row.querySelector('.rank');
        if (rank) rank.textContent = String(visible).padStart(2, '0');
      }
    });
    const empty = document.querySelector('#empty-state');
    if (empty) empty.style.display = visible ? 'none' : 'block';
    const count = document.querySelector('#result-count');
    if (count) count.textContent = String(visible);
  };
  const sortRows = () => {
    if (!sort || !list) return;
    const scopeOrder = { yes: 0, kinda: 1, no: 2 };
    const sorted = [...rows].sort((a, b) => {
      if (sort.value === 'name') return a.dataset.name.localeCompare(b.dataset.name);
      if (sort.value === 'price-low') return Number(a.dataset.price) - Number(b.dataset.price);
      if (sort.value === 'price-high') return Number(b.dataset.price) - Number(a.dataset.price);
      if (sort.value === 'scope') return scopeOrder[a.dataset.scope] - scopeOrder[b.dataset.scope] || a.dataset.name.localeCompare(b.dataset.name);
      return Number(b.dataset.votes) - Number(a.dataset.votes) || Number(a.dataset.order) - Number(b.dataset.order);
    });
    sorted.forEach((row) => list.appendChild(row));
    filter();
  };
  search?.addEventListener('input', filter);
  chips.forEach((chip) => chip.addEventListener('click', () => {
    category = chip.dataset.category;
    chips.forEach((item) => item.classList.toggle('active', item === chip));
    filter();
  }));
  scopeChips.forEach((chip) => chip.addEventListener('click', () => {
    scope = chip.dataset.scope;
    scopeChips.forEach((item) => item.classList.toggle('active', item === chip));
    filter();
  }));
  sort?.addEventListener('change', sortRows);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header?.classList.contains('menu-open')) { closeMenu(); navToggle?.focus(); }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && search) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; search.blur(); filter(); }
  });
  const params = new URLSearchParams(location.search);
  if (search && params.get('q')) { search.value = params.get('q'); filter(); }

  const toolsSearch = document.querySelector('[data-tools-search]');
  const toolCards = [...document.querySelectorAll('[data-tools-grid] [data-tool-card]')];
  const toolChips = [...document.querySelectorAll('[data-tool-category]')];
  let toolCategory = 'all';
  const filterTools = () => {
    const query = (toolsSearch?.value || '').trim().toLowerCase();
    let visible = 0;
    toolCards.forEach((card) => {
      const matchesText = !query || card.dataset.name.includes(query);
      const matchesCategory = toolCategory === 'all' || card.dataset.category === toolCategory;
      const slot = card.closest('[data-tool-slot]');
      slot.hidden = !(matchesText && matchesCategory);
      if (!slot.hidden) visible++;
    });
    const empty = document.querySelector('[data-tools-empty]');
    if (empty) empty.hidden = visible > 0;
  };
  toolsSearch?.addEventListener('input', filterTools);
  toolChips.forEach((chip) => chip.addEventListener('click', () => {
    toolCategory = chip.dataset.toolCategory;
    toolChips.forEach((item) => item.classList.toggle('active', item === chip));
    filterTools();
  }));

  const opportunitySearch = document.querySelector('[data-opportunity-search]');
  const opportunityItems = [...document.querySelectorAll('[data-opportunity-item]')];
  const opportunityChips = [...document.querySelectorAll('[data-opportunity-category]')];
  let opportunityCategory = 'all';
  const filterOpportunities = () => {
    const query = (opportunitySearch?.value || '').trim().toLowerCase();
    let visible = 0;
    opportunityItems.forEach((item) => {
      const matchesText = !query || item.dataset.search.includes(query);
      const matchesCategory = opportunityCategory === 'all' || item.dataset.category === opportunityCategory ||
        (opportunityCategory === 'available' && item.dataset.available === 'yes');
      item.hidden = !(matchesText && matchesCategory);
      if (!item.hidden) visible++;
    });
    const count = document.querySelector('[data-opportunity-count]');
    const empty = document.querySelector('[data-opportunity-empty]');
    if (count) count.textContent = String(visible);
    if (empty) empty.hidden = visible > 0;
  };
  opportunitySearch?.addEventListener('input', filterOpportunities);
  opportunityChips.forEach((chip) => chip.addEventListener('click', () => {
    opportunityCategory = chip.dataset.opportunityCategory;
    opportunityChips.forEach((item) => item.classList.toggle('active', item === chip));
    filterOpportunities();
  }));

  const odometer = document.querySelector('.odometer');
  if (odometer && !reducedMotion) {
    const target = Number(odometer.dataset.value || 0);
    const started = performance.now();
    const roll = (now) => {
      const progress = Math.min(1, (now - started) / 1100);
      const eased = 1 - Math.pow(1 - progress, 4);
      odometer.textContent = Math.floor(target * eased).toLocaleString('en-US');
      if (progress < 1) requestAnimationFrame(roll);
    };
    requestAnimationFrame(roll);
  }

  const countUp = (el) => {
    const target = Number(el.dataset.countup || 0);
    const started = performance.now();
    const roll = (now) => {
      const progress = Math.min(1, (now - started) / 1200);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 4))));
      if (progress < 1) requestAnimationFrame(roll);
    };
    requestAnimationFrame(roll);
  };
  const counters = [...document.querySelectorAll('[data-countup]')];
  if (counters.length && !reducedMotion && 'IntersectionObserver' in window) {
    counters.forEach((el) => { el.textContent = '0'; });
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { countUp(entry.target); countObserver.unobserve(entry.target); } });
    }, { threshold: 0.5 });
    counters.forEach((el) => countObserver.observe(el));
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.08 }) : null;
  document.querySelectorAll('.reveal').forEach((el) => observer ? observer.observe(el) : el.classList.add('visible'));

  const waitlist = document.querySelector('#waitlist-form');
  waitlist?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = waitlist.querySelector('button');
    const note = document.querySelector('#waitlist-note');
    const original = button.textContent;
    button.disabled = true; button.textContent = 'Sending…';
    try {
      const response = await fetch('/api/waitlist', { method: 'POST', body: new FormData(waitlist) });
      const data = await response.json();
      note.textContent = data.message || data.error;
      if (response.ok) waitlist.reset();
    } catch { note.textContent = 'Couldn’t send. Check your connection and try again.'; }
    finally { button.disabled = false; button.textContent = original; }
  });

  document.querySelector('[data-founder-start-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const note = form.querySelector('[data-founder-form-note]');
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Creating your launch plan…';
    try {
      const response = await fetch('/api/founder/start', { method: 'POST', body: new FormData(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not create the workspace.');
      note.textContent = `Rethink score ${data.score}. Opening your private workspace…`;
      window.location.assign(data.redirect);
    } catch (error) {
      note.textContent = error.message || 'Could not create the workspace. Try again.';
      button.disabled = false;
      button.innerHTML = original;
    }
  });

  document.querySelectorAll('[data-goal-id]').forEach((checkbox) => checkbox.addEventListener('change', async () => {
    const list = checkbox.closest('[data-goal-list]');
    const row = checkbox.closest('.os-goal');
    const marker = row.querySelector('i');
    const note = document.querySelector('[data-goal-note]');
    const position = [...list.querySelectorAll('[data-goal-id]')].indexOf(checkbox) + 1;
    checkbox.disabled = true;
    try {
      const body = new FormData();
      body.set('goalId', checkbox.dataset.goalId);
      body.set('completed', String(checkbox.checked));
      const response = await fetch(`/api/founder/goals/${list.dataset.businessId}`, { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Progress could not be saved.');
      row.classList.toggle('complete', checkbox.checked);
      marker.textContent = checkbox.checked ? '✓' : String(position).padStart(2, '0');
      note.textContent = checkbox.checked ? 'Action complete. Keep the evidence.' : 'Action reopened.';
    } catch (error) {
      checkbox.checked = !checkbox.checked;
      note.textContent = error.message || 'Progress could not be saved.';
    } finally {
      checkbox.disabled = false;
    }
  }));

  document.querySelector('[data-creator-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    const note = form.querySelector('.form-note');
    const original = button.textContent;
    button.disabled = true; button.textContent = 'Submitting…';
    try {
      const response = await fetch('/api/submit-product', { method: 'POST', body: new FormData(form) });
      const data = await response.json();
      note.textContent = data.message || data.error;
      if (response.ok) form.reset();
    } catch { note.textContent = 'Couldn’t submit. Check your connection and try again.'; }
    finally { button.disabled = false; button.textContent = original; }
  });

  document.querySelector('[data-community-form]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    const note = form.querySelector('.form-note');
    const original = button.textContent;
    button.disabled = true; button.textContent = 'Listing your product…';
    try {
      const response = await fetch('/api/community-products', { method: 'POST', body: new FormData(form) });
      const data = await response.json();
      note.textContent = data.message || data.error;
      if (response.ok) window.location.assign('/showcase?submitted=1#community-products');
    } catch { note.textContent = 'Couldn’t list the product. Check your connection and try again.'; }
    finally { button.disabled = false; button.textContent = original; }
  });

  document.querySelector('[data-demo-add]')?.addEventListener('click', (event) => {
    const list = document.querySelector('[data-demo-items]');
    const item = document.createElement('button');
    item.type = 'button';
    item.innerHTML = `<i>${String(list.children.length + 1).padStart(2, '0')}</i><span><b>New product item</b><small>Added just now</small></span><em>DRAFT</em>`;
    list.appendChild(item);
    event.currentTarget.textContent = '✓ ITEM ADDED';
    setTimeout(() => { event.currentTarget.textContent = '+ ADD ITEM'; }, 1400);
  });

  const agentPrefixes = {
    claude: 'Use Claude Code in the current repository. Inspect the workspace first, choose sensible defaults without asking unnecessary questions, implement the complete app, run it, test the critical flows, and fix any failures.\n\n',
    codex: 'Work autonomously in the current workspace. Build the complete product described below, preserve existing work, use server-rendered defaults where practical, run checks and tests, and continue until the core flows work.\n\n',
    cursor: 'In Cursor Agent mode, inspect the repository and implement this request end to end. Create and edit the necessary files, run the app and its checks, resolve errors, and deliver a polished working result.\n\n',
  };
  document.querySelectorAll('.copy-button').forEach((button) => button.addEventListener('click', async () => {
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(agentPrefixes[button.dataset.agent] + button.dataset.prompt);
      button.textContent = 'Copied to clipboard'; button.classList.add('copied');
    } catch { button.textContent = 'Copy failed. Select the prompt above.'; }
    setTimeout(() => { button.textContent = original; button.classList.remove('copied'); }, 1800);
  }));

  const voteButton = document.querySelector('[data-vote]');
  voteButton?.addEventListener('click', async () => {
    voteButton.disabled = true;
    const note = document.querySelector('[data-vote-note]');
    try {
      const response = await fetch(`/api/vote/${voteButton.dataset.vote}`, { method: 'POST' });
      const data = await response.json();
      voteButton.querySelector('span').textContent = data.count;
      note.textContent = data.message;
      voteButton.classList.toggle('voted', data.added);
    } catch { note.textContent = 'The vote could not be saved. Please try again.'; }
    finally { voteButton.disabled = false; }
  });

  document.querySelector('[data-share]')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    const share = `https://x.com/intent/post?text=${encodeURIComponent(button.dataset.text)}&url=${encodeURIComponent(button.dataset.url)}`;
    window.open(share, '_blank', 'noopener,noreferrer,width=700,height=520');
  });
})();
