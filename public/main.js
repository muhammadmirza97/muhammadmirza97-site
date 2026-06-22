const GITHUB_USER = 'muhammadmirza97';

const LANG_COLORS = {
  JavaScript:  '#F7DF1E',
  TypeScript:  '#3178C6',
  Python:      '#3572A5',
  Java:        '#B07219',
  'C++':       '#F34B7D',
  C:           '#555555',
  'C#':        '#239120',
  HTML:        '#E34C26',
  CSS:         '#563D7C',
  Go:          '#00ADD8',
  Rust:        '#DEA584',
  Ruby:        '#701516',
  PHP:         '#4F5D95',
  Swift:       '#F05138',
  Kotlin:      '#A97BFF',
  Shell:       '#89E051',
  Dart:        '#00B4AB',
  Scala:       '#C22D40',
  R:           '#276DC3',
  Vue:         '#42B883',
};

/* ---- Dark mode toggle ---- */
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

function applyTheme(dark) {
  htmlEl.setAttribute('data-theme', dark ? 'dark' : 'light');
  themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

// Sync button aria-label with whatever the inline <head> script already set
applyTheme(htmlEl.getAttribute('data-theme') === 'dark');

themeToggle.addEventListener('click', () => {
  const dark = htmlEl.getAttribute('data-theme') !== 'dark';
  sessionStorage.setItem('theme', dark ? 'dark' : 'light');
  applyTheme(dark);
});

/* ---- Nav: scroll shadow ---- */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ---- Nav: mobile burger ---- */
const burger  = document.getElementById('burger');
const navList = document.getElementById('navList');

burger.addEventListener('click', () => {
  const open = navList.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

navList.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navList.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

/* ---- Nav: active link on scroll ---- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(l => l.classList.remove('active'));
    const target = document.querySelector(`.nav__link[href="#${entry.target.id}"]`);
    if (target) target.classList.add('active');
  });
}, { rootMargin: '-35% 0px -60% 0px' });

sections.forEach(s => sectionObserver.observe(s));

/* ---- Repos ---- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRepoCard(repo) {
  const color   = LANG_COLORS[repo.language] || '#CBD5E1';
  const desc    = repo.description ? escapeHtml(repo.description) : '<em>No description</em>';
  const langHtml = repo.language
    ? `<span class="repo-card__lang">
         <span class="repo-card__lang-dot" style="--lang-color:${color}"></span>
         ${escapeHtml(repo.language)}
       </span>`
    : '';
  const starsHtml = repo.stargazers_count > 0
    ? `<span class="repo-card__stars">
         <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
           <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
         </svg>
         ${repo.stargazers_count}
       </span>`
    : '';

  const card = document.createElement('a');
  card.href     = escapeHtml(repo.html_url);
  card.target   = '_blank';
  card.rel      = 'noopener noreferrer';
  card.className = 'repo-card';
  card.setAttribute('aria-label', `${repo.name} on GitHub`);
  card.innerHTML = `
    <div class="repo-card__name">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5
                 .28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2
                 c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5
                 -.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>
        <path d="M9 18c-4.51 2-5-2-7-2"/>
      </svg>
      ${escapeHtml(repo.name)}
    </div>
    <p class="repo-card__desc">${desc}</p>
    ${(langHtml || starsHtml)
      ? `<div class="repo-card__meta">${langHtml}${starsHtml}</div>`
      : ''}
  `;
  return card;
}

async function loadRepos() {
  const grid = document.getElementById('reposGrid');
  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`
    );
    if (!res.ok) throw new Error(`GitHub responded with ${res.status}`);
    const repos = await res.json();

    grid.innerHTML = '';

    if (!Array.isArray(repos) || repos.length === 0) {
      grid.innerHTML = '<p class="repos__empty">No public repositories yet — check back soon.</p>';
      return;
    }

    const fragment = document.createDocumentFragment();
    repos.forEach(repo => fragment.appendChild(buildRepoCard(repo)));
    grid.appendChild(fragment);

  } catch (err) {
    console.error('Repos fetch failed:', err);
    grid.innerHTML = `
      <p class="repos__error">
        Could not load repositories right now.
        Visit <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener noreferrer">
          github.com/${GITHUB_USER}
        </a> directly.
      </p>`;
  }
}

loadRepos();
