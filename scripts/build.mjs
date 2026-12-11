import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import toml from '@iarna/toml';
import * as yaml from 'js-yaml';
import * as sass from 'sass';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import { Resvg } from '@resvg/resvg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CONTENT_DIR = path.join(ROOT, 'content');
const STATIC_DIR = path.join(ROOT, 'static');
const THEME_DIR = path.join(ROOT, 'themes', 'duckquill');
const THEME_STATIC_DIR = path.join(THEME_DIR, 'static');
const THEME_SASS_DIR = path.join(THEME_DIR, 'sass');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function emptyDirContents(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      emptyDirContents(entryPath);
      try {
        fs.rmdirSync(entryPath);
      } catch {
        // Ignore if directory couldn't be removed on overlayfs; contents are already empty
      }
    } else {
      fs.rmSync(entryPath, { force: true, maxRetries: 5, retryDelay: 30 });
    }
  }
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
    } catch {
      emptyDirContents(dir);
    }
  }
  ensureDir(dir);
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHtml(html) {
  return String(html ?? '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function loadTomlSafe(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return toml.parse(fs.readFileSync(filePath, 'utf-8'));
}

function loadI18n(lang) {
  const themeStrings = loadTomlSafe(path.join(THEME_DIR, 'i18n', `${lang}.toml`));
  const siteStrings = loadTomlSafe(path.join(ROOT, 'i18n', `${lang}.toml`));
  return { ...themeStrings, ...siteStrings };
}

function translate(key, lang, strings, { number = -1, def = '', replace = true } = {}) {
  const slavic = new Set(['uk', 'be', 'bs', 'hr', 'ru', 'sr', 'cs', 'sk']);
  let prefix = '';
  if (number === 0) prefix = 'zero_';
  else if (number === 1) prefix = 'one_';

  if (number !== -1 && prefix === '') {
    if (lang === 'ar') {
      const mod = number % 100;
      if (number === 2) prefix = 'two_';
      else if (mod >= 3 && mod <= 10) prefix = 'few_';
      else prefix = 'many_';
    } else if (slavic.has(lang)) {
      const m10 = number % 10;
      const m100 = number % 100;
      if (m10 === 1 && m100 !== 11) prefix = 'one_';
      else if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) prefix = 'few_';
      else prefix = 'many_';
    } else {
      prefix = 'many_';
    }
  }

  const finalKey = `${prefix}${key}`;
  let text = strings[finalKey] ?? strings[key] ?? def;
  if (replace && number !== -1) {
    text = String(text).replace(/\$NUMBER/g, String(number));
  }
  return String(text);
}

function formatDate(dateVal, lang) {
  if (!dateVal) return '';
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  const locale = lang === 'cs' ? 'cs-CZ' : 'en-US';
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function toIsoDate(dateVal) {
  if (!dateVal) return '';
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toISOString();
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (normalized.startsWith('+++\n')) {
    const end = normalized.indexOf('\n+++\n', 4);
    if (end !== -1) {
      const fmRaw = normalized.slice(4, end);
      const body = normalized.slice(end + 5);
      return { meta: toml.parse(fmRaw), body };
    }
  } else if (normalized.startsWith('---\n')) {
    const end = normalized.indexOf('\n---\n', 4);
    if (end !== -1) {
      const fmRaw = normalized.slice(4, end);
      const body = normalized.slice(end + 5);
      return { meta: yaml.load(fmRaw) || {}, body };
    }
  }
  return { meta: {}, body: normalized };
}

function createMarkdownRenderer({ insertAnchorLinks = false } = {}) {
  const usedIds = new Map();
  const headings = [];

  const marked = new Marked({
    gfm: true,
    breaks: false,
  });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const textHtml = this.parser.parseInline(tokens);
        const plain = stripHtml(textHtml);
        let id = slugify(plain) || 'section';
        const count = usedIds.get(id) || 0;
        usedIds.set(id, count + 1);
        if (count > 0) id = `${id}-${count}`;

        if (depth >= 1 && depth <= 3) {
          headings.push({ level: depth, title: plain, id, permalink: `#${id}` });
        }

        const anchor = insertAnchorLinks
          ? `<a class="zola-anchor" href="#${id}" aria-label="Anchor link for: ${escapeHtml(id)}"><i class="icon"></i></a>`
          : '';
        return `<h${depth} id="${id}">${textHtml}${anchor}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const language = (lang || '').trim().split(/\s+/)[0];
        if (language) {
          let highlighted;
          if (hljs.getLanguage(language)) {
            highlighted = hljs.highlight(text, { language }).value;
          } else {
            highlighted = escapeHtml(text);
          }
          return `<pre class="language-${escapeHtml(language)}" data-lang="${escapeHtml(language)}"><code class="language-${escapeHtml(language)}">${highlighted}</code></pre>\n`;
        }
        return `<pre><code>${escapeHtml(text)}</code></pre>\n`;
      },
    },
  });

  return { marked, headings };
}

function renderShortcodesAndMarkdown(body, options = {}) {
  const { marked, headings } = createMarkdownRenderer(options);
  const placeholders = [];

  const withPlaceholders = body.replace(
    /\{%\s*(crt|alert)\(([^)]*)\)\s*%\}([\s\S]*?)\{%\s*end\s*%\}/g,
    (_, name, argsRaw, inner) => {
      const innerRenderer = createMarkdownRenderer({ insertAnchorLinks: false });
      const innerHtml = innerRenderer.marked.parse(inner.trim());
      let html = '';
      if (name === 'crt') {
        html = `<div class="crt scanlines" aria-hidden="true">\n${innerHtml}</div>\n`;
      } else if (name === 'alert') {
        let alertType = 'note';
        const match = argsRaw.match(/\b(note|tip|important|warning|caution|edit|fact)\s*=\s*true\b/);
        if (match) alertType = match[1];
        html = `<blockquote class="markdown-alert-${alertType}">\n${innerHtml}</blockquote>\n`;
      }
      const token = `\n\n<!--SHORTCODE_${placeholders.length}-->\n\n`;
      placeholders.push(html);
      return token;
    }
  );

  let html = marked.parse(withPlaceholders);
  placeholders.forEach((snippet, i) => {
    const marker = `<!--SHORTCODE_${i}-->`;
    html = html.replace(new RegExp(`<p>\\s*${marker}\\s*</p>`, 'g'), snippet);
    html = html.replace(marker, snippet);
  });

  return { html, headings };
}

function renderInlineMarkdown(text) {
  if (!text) return '';
  const { marked } = createMarkdownRenderer({ insertAnchorLinks: false });
  return marked.parse(String(text));
}

function getUrl(rawPath, lang, defaultLang) {
  if (!rawPath) return '/';
  if (/^https?:\/\//.test(rawPath)) return rawPath;
  let clean = rawPath;
  if (clean.startsWith('@/')) {
    clean = '/' + clean.slice(2).replace(/_index(\.[a-z-]+)?\.md$/i, '').replace(/index(\.[a-z-]+)?\.md$/i, '');
  }
  if (!clean.startsWith('/')) {
    clean = '/' + clean;
  }
  const isAsset = /\.[a-z0-9]+$/i.test(clean);
  if (isAsset) {
    return clean;
  }
  if (!clean.endsWith('/')) clean += '/';
  if (lang && lang !== defaultLang) {
    if (clean === '/') return `/${lang}/`;
    if (!clean.startsWith(`/${lang}/`)) {
      return `/${lang}${clean}`;
    }
  }
  return clean;
}

function isLinkActive(normHref, normCurrent, normHome) {
  if (!normHref || normHref === normHome) {
    return normCurrent === normHome;
  }
  return normCurrent === normHref || normCurrent.startsWith(`${normHref}/`);
}

function buildNavHtml({ config, lang, currentPath, strings, allI18n }) {
  const defaultLang = config.default_language || 'en';
  const nav = config.extra?.nav || {};
  const links = nav.links || [];
  const normCurrent = currentPath.replace(/\/$/, '') || '/';
  const homeUrl = getUrl('/', lang, defaultLang);
  const normHome = homeUrl.replace(/\/$/, '') || '/';

  const renderNavLink = (link) => {
    const label = escapeHtml(translate(link.name, lang, strings, { def: link.name }));
    if (link.menu && link.menu.length > 0) {
      let hasActiveChild = false;
      const items = link.menu.map((sub) => {
        const subLabel = escapeHtml(translate(sub.name, lang, strings, { def: sub.name }));
        if (/^https?:\/\//.test(sub.url)) {
          return `<li><a href="${escapeHtml(sub.url)}" rel="noopener noreferrer" class="external">${subLabel}</a></li>`;
        }
        const href = getUrl(sub.url, lang, defaultLang);
        const normHref = href.replace(/\/$/, '') || '/';
        const active = isLinkActive(normHref, normCurrent, normHome);
        if (active) hasActiveChild = true;
        const activeAttr = active ? ' class="active"' : '';
        const currentAttr = normHref === normCurrent ? ' aria-current="page"' : '';
        return `<li><a href="${escapeHtml(href)}"${activeAttr}${currentAttr}>${subLabel}</a></li>`;
      }).join('');
      const summaryClass = hasActiveChild ? ' class="active"' : '';
      return `<li class="nav-link-item"><details class="closable"><summary${summaryClass}>${label}</summary><ul>${items}</ul></details></li>`;
    }
    if (/^https?:\/\//.test(link.url)) {
      return `<li class="nav-link-item"><a href="${escapeHtml(link.url)}" rel="noopener noreferrer" class="external">${label}</a></li>`;
    }
    const href = getUrl(link.url, lang, defaultLang);
    const normHref = href.replace(/\/$/, '') || '/';
    const active = isLinkActive(normHref, normCurrent, normHome);
    const activeAttr = active ? ' class="active"' : '';
    const currentAttr = normHref === normCurrent ? ' aria-current="page"' : '';
    return `<li class="nav-link-item"><a href="${escapeHtml(href)}"${activeAttr}${currentAttr}>${label}</a></li>`;
  };

  const homeActive = normHome === normCurrent ? ' class="active" aria-current="page"' : '';

  const langCodes = [defaultLang, ...Object.keys(config.languages || {})];
  const uniqueLangs = [...new Set(langCodes)];
  const langItems = uniqueLangs
    .filter((lcode) => lcode !== lang)
    .map((lcode) => {
      const lStrings = allI18n[lcode] || {};
      const langName = escapeHtml(lStrings.language_name || lcode);
      let targetUrl;
      if (lcode === defaultLang) {
        targetUrl = currentPath.replace(new RegExp(`^/${lang}/`), '/');
      } else if (lang === defaultLang) {
        targetUrl = `/${lcode}${currentPath === '/' ? '/' : currentPath}`;
      } else {
        targetUrl = currentPath.replace(new RegExp(`^/${lang}/`), `/${lcode}/`);
      }
      targetUrl = targetUrl.replace(/\/+/g, '/');
      return `<li><a lang="${escapeHtml(lcode)}" onclick="try{localStorage.setItem('preferred_lang','${escapeHtml(lcode)}');}catch(e){}" href="${escapeHtml(targetUrl)}">${langName}</a></li>`;
    })
    .join('');

  const languageSwitcher = uniqueLangs.length > 1 ? `
    <li id="language-switcher">
      <details class="closable">
        <summary class="circle" title="${escapeHtml(translate('language', lang, strings, { def: 'Language' }))}">
          <i class="icon"></i>
        </summary>
        <ul>${langItems}</ul>
      </details>
    </li>` : '';

  const themeSwitcher = nav.show_theme_switcher !== false ? `
    <li id="theme-switcher">
      <details class="closable">
        <summary class="circle" title="${escapeHtml(translate('theme', lang, strings, { def: 'Theme' }))}">
          <i class="icon"></i>
        </summary>
        <ul>
          <li><button class="circle" id="theme-light" title="${escapeHtml(translate('theme_light', lang, strings, { def: 'Switch to Light Theme' }))}"><i class="icon"></i></button></li>
          <li><button class="circle" id="theme-dark" title="${escapeHtml(translate('theme_dark', lang, strings, { def: 'Switch to Dark Theme' }))}"><i class="icon"></i></button></li>
          <li><button class="circle" id="theme-system" title="${escapeHtml(translate('theme_system', lang, strings, { def: 'Use System Theme' }))}"><i class="icon"></i></button></li>
        </ul>
      </details>
    </li>` : '';

  const searchToggle = config.build_search_index ? `
    <li id="search">
      <button id="search-toggle" class="circle" title="${escapeHtml(translate('search', lang, strings, { def: 'Search' }))}">
        <i class="icon"></i>
      </button>
    </li>` : '';

  const searchContainer = config.build_search_index ? `
    <div id="search-container">
      <label for="search-bar" class="visually-hidden">${escapeHtml(translate('search', lang, strings, { def: 'Search' }))}</label>
      <input id="search-bar" placeholder="${escapeHtml(translate('search_for', lang, strings, { def: 'Search for' }))}…" autocomplete="off" type="search" disabled>
      <div id="search-results-container">
        <div id="search-results"></div>
      </div>
    </div>` : '';

  const feedFiles = Array.isArray(config.feed_filenames) && config.feed_filenames.length > 1
    ? config.feed_filenames
    : ['atom.xml', 'rss.xml'];
  const feedPrefix = lang === defaultLang ? '' : `/${lang}`;
  const feedTitle = escapeHtml(translate('feed', lang, strings, { def: 'Feed' }));
  let feedControl = '';
  if (config.generate_feeds && nav.show_feed) {
    feedControl = `
      <li id="feed">
        <details class="closable">
          <summary class="circle" title="${feedTitle}"><i class="icon"></i></summary>
          <ul>
            ${feedFiles.map((f) => `<li><a href="${escapeHtml(`${feedPrefix}/${f}`)}" rel="noopener noreferrer">${f === 'atom.xml' ? 'Atom' : 'RSS'}</a></li>`).join('')}
          </ul>
        </details>
      </li>`;
  }

  const menuTitle = escapeHtml(translate('menu', lang, strings, { def: 'Menu' }));

  return `
<header id="site-nav">
  <nav>
    <a href="#main-content" tabindex="0">${escapeHtml(translate('skip_to_content', lang, strings, { def: 'Skip to Main Content' }))}</a>
    <ul>
      <li id="home">
        <a href="${escapeHtml(homeUrl)}"${homeActive}>
          <i class="icon"></i>${escapeHtml(config.title)}
        </a>
      </li>
      <li class="divider"></li>
      <li id="nav-drawer">
        <ul id="nav-drawer-list">
          ${links.map(renderNavLink).join('')}
        </ul>
      </li>
      <li class="divider"></li>
      ${searchToggle}
      ${languageSwitcher}
      ${themeSwitcher}
      ${feedControl}
      <li id="nav-menu-toggle-item">
        <button id="nav-menu-toggle" class="circle" type="button" aria-expanded="false" aria-label="${menuTitle}" title="${menuTitle}">
          <i class="icon"></i>
        </button>
      </li>
    </ul>
  </nav>
  ${searchContainer}
</header>`;
}

function buildFooterHtml({ config, lang, currentPath, strings }) {
  const defaultLang = config.default_language || 'en';
  const footer = config.extra?.footer || {};
  const links = footer.links || [];
  const normCurrent = currentPath.replace(/\/$/, '') || '/';
  const normHome = getUrl('/', lang, defaultLang).replace(/\/$/, '') || '/';

  const footerLinks = links.length > 0 ? `
    <nav>
      <ul>
        ${links.map((link) => {
          const label = escapeHtml(translate(link.name, lang, strings, { def: link.name }));
          if (/^https?:\/\//.test(link.url)) {
            return `<li><a href="${escapeHtml(link.url)}" rel="noopener noreferrer" class="external">${label}</a></li>`;
          }
          const href = getUrl(link.url, lang, defaultLang);
          const normHref = href.replace(/\/$/, '') || '/';
          const active = isLinkActive(normHref, normCurrent, normHome) ? ' class="active"' : '';
          return `<li><a href="${escapeHtml(href)}"${active}>${label}</a></li>`;
        }).join('')}
      </ul>
    </nav>` : '';

  const year = new Date().getFullYear();
  const copyrightHtml = footer.show_copyright
    ? `<p>&copy; ${escapeHtml(config.title)}, ${year}</p>`
    : '';

  const socials = footer.socials || [];
  const socialsHtml = socials.length > 0 ? `
    <ul id="socials">
      ${socials.map((s) => `
        <li>
          <a href="${escapeHtml(s.url)}" rel="noopener noreferrer me" title="${escapeHtml(s.name)}">
            <i class="icon" style='--icon: url("data:image/svg+xml,${escapeHtml(String(s.icon || '').trim())}")'></i>
            <span>${escapeHtml(s.name)}</span>
          </a>
        </li>`).join('')}
    </ul>` : '';

  return `
<footer id="site-footer">
  ${footerLinks}
  ${copyrightHtml}
  ${socialsHtml}
</footer>`;
}

function getSiteBaseUrl(config) {
  return (process.env.APP_URL || config.base_url || 'https://sdragonex.github.io/').replace(/\/$/, '');
}

function getSearchSectionMeta(sectionKey, lang, sectionTitle, isChild = false) {
  const cs = lang === 'cs';
  switch (sectionKey) {
    case 'blog':
      return { section: 'blog', sectionLabel: 'Blog' };
    case 'projects':
      return {
        section: 'projects',
        sectionLabel: isChild ? (cs ? 'Projekt' : 'Project') : (cs ? 'Projekty' : 'Projects'),
      };
    case 'interests':
      return { section: 'interests', sectionLabel: cs ? 'Co mě baví' : 'Interests' };
    case 'interesting':
      return { section: 'interesting', sectionLabel: cs ? 'Zajímavosti' : 'Interesting' };
    case 'about':
      return { section: 'about', sectionLabel: cs ? 'O mně' : 'About' };
    case '':
      return { section: 'home', sectionLabel: cs ? 'Úvod' : 'Home' };
    default:
      return {
        section: sectionKey || 'page',
        sectionLabel: sectionTitle || (cs ? 'Stránka' : 'Page'),
      };
  }
}

function wrapTextLines(text, maxCharsPerLine, maxLines) {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word.slice(0, maxCharsPerLine - 1) + '…');
        current = '';
      }
      if (lines.length === maxLines) {
        if (current || i < words.length - 1) {
          const last = lines[maxLines - 1];
          lines[maxLines - 1] = last.length >= maxCharsPerLine
            ? last.slice(0, maxCharsPerLine - 1) + '…'
            : last.replace(/[.,;:!?-]*$/, '') + '…';
        }
        return lines;
      }
    }
  }
  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] = last.slice(0, Math.max(1, maxCharsPerLine - 1)) + '…';
    }
  }
  return lines.slice(0, maxLines);
}

function generateOgCardPng({ page = null, section = null, lang, strings, config }) {
  const item = page || section;
  const isSection = !page;
  const slug = isSection
    ? (item.relDir || 'home')
    : (item.relDir.split('/').pop() || 'post');
  const relPath = isSection
    ? `og/${lang}/section-${slug}.png`
    : `og/${lang}/${item.sectionKey}-${slug}.png`;

  const defaultLang = config?.default_language || 'en';
  const langCfg = lang === defaultLang ? config : { ...config, ...(config?.languages?.[lang] || {}) };
  const rawTitle = String(item.meta.title || 'Dany Chaker').trim();
  const titleText = isSection && item.relDir === ''
    ? (lang === 'cs' ? 'Dany Chaker — Softwarový vývojář' : 'Dany Chaker — Software Engineer')
    : rawTitle;
  const descText = String(item.meta.description || langCfg?.description || '').trim();
  const dateLabel = !isSection && item.meta.date ? formatDate(item.meta.date, lang) : '';

  const secMeta = getSearchSectionMeta(
    isSection ? item.relDir : item.sectionKey,
    lang,
    rawTitle,
    !isSection
  );
  const secLabel = secMeta.sectionLabel;
  const roleTag = lang === 'cs'
    ? 'Softwarové inženýrství a systémová architektura'
    : 'Software Engineering & Systems Architecture';
  const urlPreview = `sdragonex.github.io${item.urlPath}`;

  const bottomRightLabel = isSection
    ? (lang === 'cs' ? 'Osobní web' : 'Personal Site')
    : translate('minutes_read', lang, strings, {
        number: item.readingTime,
        def: '$NUMBER minute read',
      });

  const longTitle = titleText.length > 52;
  const titleFontSize = longTitle ? 42 : 48;
  const titleLineHeight = longTitle ? 54 : 60;
  const titleLines = wrapTextLines(titleText, longTitle ? 36 : 31, 3);
  const titleStartY = 196;
  const accentY = titleStartY + (titleLines.length - 1) * titleLineHeight + 28;
  const descStartY = accentY + 46;
  const maxDescLines = titleLines.length >= 3 ? 2 : 3;
  const descLines = wrapTextLines(descText, 64, maxDescLines);

  const metaTopRight = [secLabel, dateLabel].filter(Boolean).join('  ·  ');

  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="crtGlow" cx="0.18" cy="0.15" r="0.9">
      <stop offset="0%" stop-color="#ED2100" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#190505" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#050506" stop-opacity="1"/>
    </radialGradient>
    <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="2" fill="#000000" fill-opacity="0.28"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="#050506"/>
  <rect width="1200" height="630" fill="url(#crtGlow)"/>
  <rect width="1200" height="630" fill="url(#scanlines)"/>

  <!-- Terminal CRT Bezel -->
  <rect x="44" y="40" width="1112" height="550" rx="18" fill="#0A0A0C" fill-opacity="0.92" stroke="#ED2100" stroke-opacity="0.72" stroke-width="2"/>
  <rect x="52" y="48" width="1096" height="534" rx="14" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="1"/>
  <rect x="44" y="40" width="1112" height="550" rx="18" fill="url(#scanlines)" opacity="0.45"/>

  <!-- Top Terminal Header -->
  <circle cx="84" cy="82" r="5" fill="#ED2100"/>
  <text x="102" y="88" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="18" font-weight="700" fill="#E4E4E7">${escapeHtml(urlPreview)}</text>
  <text x="1116" y="88" text-anchor="end" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="17" font-weight="500" fill="#A1A1AA">${escapeHtml(metaTopRight)}</text>
  <line x1="76" y1="112" x2="1124" y2="112" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>

  <!-- Article Title -->
  ${titleLines.map((line, idx) => `<text x="78" y="${titleStartY + idx * titleLineHeight}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="${titleFontSize}" font-weight="700" fill="#FAFAFA" letter-spacing="-0.6">${escapeHtml(line)}</text>`).join('\n  ')}

  <!-- Accent Rule -->
  <rect x="78" y="${accentY}" width="76" height="4" rx="2" fill="#ED2100"/>

  <!-- Description -->
  ${descLines.map((line, idx) => `<text x="78" y="${descStartY + idx * 35}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="23" font-weight="400" fill="#B4B4BE">${escapeHtml(line)}</text>`).join('\n  ')}

  <!-- Footer -->
  <line x1="76" y1="518" x2="1124" y2="518" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1"/>
  <text x="78" y="556" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="18" font-weight="700" fill="#FAFAFA">Dany Chaker <tspan fill="#71717A" font-weight="400"> ·  ${escapeHtml(roleTag)}</tspan></text>
  <text x="1116" y="556" text-anchor="end" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="18" font-weight="700" fill="#ED2100">${escapeHtml(bottomRightLabel)}</text>
</svg>`;

  const ogHash = crypto.createHash('sha256').update(svg).digest('hex').slice(0, 16);
  const cacheDir = path.join(ROOT, '.cache', 'og-cards');
  const cacheName = isSection ? `${lang}-section-${slug}` : `${lang}-${item.sectionKey}-${slug}`;
  const cachedPngPath = path.join(cacheDir, `${cacheName}.png`);
  const cachedHashPath = path.join(cacheDir, `${cacheName}.hash`);
  const publicOut = path.join(PUBLIC_DIR, relPath);
  ensureDir(path.dirname(publicOut));

  if (
    fs.existsSync(cachedPngPath) &&
    fs.existsSync(cachedHashPath) &&
    fs.readFileSync(cachedHashPath, 'utf-8') === ogHash
  ) {
    fs.copyFileSync(cachedPngPath, publicOut);
    return `/${relPath}`;
  }

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'DejaVu Sans',
    },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  ensureDir(cacheDir);
  fs.writeFileSync(cachedPngPath, pngBuffer);
  fs.writeFileSync(cachedHashPath, ogHash, 'utf-8');
  fs.writeFileSync(publicOut, pngBuffer);

  return `/${relPath}`;
}

function buildJsonLd({
  siteBaseUrl,
  canonicalUrl,
  lang,
  fullTitle,
  siteDesc,
  currentPath,
  sectionKey,
  pageMeta,
  wordCount,
  sectionTitle,
  ogImageUrl,
}) {
  const personId = `${siteBaseUrl}/#person`;
  const websiteId = `${siteBaseUrl}/#website`;
  const isHome = currentPath === '/' || currentPath === `/${lang}/`;

  const personNode = {
    '@type': 'Person',
    '@id': personId,
    name: 'Dany Chaker',
    url: `${siteBaseUrl}/`,
    image: `${siteBaseUrl}/card.png`,
    jobTitle: lang === 'cs' ? 'Softwarový vývojář a asistent specialisty IT' : 'Software Developer & IT Specialist Assistant',
    description: lang === 'cs'
      ? 'Softwarový vývojář z Brna zaměřený na C#, Python, Flutter, Supabase a systémovou architekturu. Asistent specialisty IT v HBH Projekt a autor projektů 4Fit, Maturita, SuppleZ a Impostor.'
      : 'Software developer based in Brno, Czechia focused on C#, Python, Flutter, Supabase, and systems architecture. IT Specialist Assistant at HBH Projekt and creator of 4Fit, Maturita, SuppleZ, and Impostor.',
    worksFor: {
      '@type': 'Organization',
      name: 'HBH Projekt spol. s r.o.',
    },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: 'Střední škola technická a ekonomická Brno, Olomoucká (SŠTE Brno)',
    },
    homeLocation: {
      '@type': 'Place',
      name: 'Brno, Czechia',
    },
    knowsLanguage: ['cs', 'en'],
    knowsAbout: [
      'C#', '.NET', 'Python', 'Flutter', 'Dart', 'JavaScript',
      'PostgreSQL', 'Supabase', 'Systems Architecture', 'Progressive Web Apps', 'Computer Networking',
    ],
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'JavaScript Essentials 1', credentialCategory: 'Certification' },
      { '@type': 'EducationalOccupationalCredential', name: 'CSS Essentials', credentialCategory: 'Certification' },
      { '@type': 'EducationalOccupationalCredential', name: 'HTML Essentials', credentialCategory: 'Certification' },
      { '@type': 'EducationalOccupationalCredential', name: 'IT Essentials: PC Hardware & Software', credentialCategory: 'Certification' },
      { '@type': 'EducationalOccupationalCredential', name: 'Python Essentials 2 (Intermediate)', credentialCategory: 'Certification' },
      { '@type': 'EducationalOccupationalCredential', name: 'Python Essentials 1 (Basics)', credentialCategory: 'Certification' },
    ],
    sameAs: [
      'https://github.com/SDragonex',
      'https://linkedin.com/in/danychaker',
      'https://x.com/sdragonex',
      'https://instagram.com/chaker.dany',
    ],
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${siteBaseUrl}/`,
    name: 'Dany Chaker',
    inLanguage: ['en', 'cs'],
    author: { '@id': personId },
    publisher: { '@id': personId },
  };

  const graph = [personNode, websiteNode];

  if (isHome) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: fullTitle,
      description: siteDesc,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
    });
    const langPrefix = lang === 'en' ? '' : `/${lang}`;
    graph.push({
      '@type': 'ItemList',
      name: lang === 'cs' ? 'Vybrané projekty Danyho Chakera' : 'Featured Projects by Dany Chaker',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '4Fit', url: `${siteBaseUrl}${langPrefix}/projects/4fit/` },
        { '@type': 'ListItem', position: 2, name: 'Maturita', url: `${siteBaseUrl}${langPrefix}/projects/maturita/` },
        { '@type': 'ListItem', position: 3, name: 'SuppleZ', url: `${siteBaseUrl}${langPrefix}/projects/supplez/` },
        { '@type': 'ListItem', position: 4, name: 'Impostor', url: `${siteBaseUrl}${langPrefix}/projects/impostor/` },
      ],
    });
  } else if (sectionKey === 'about') {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${canonicalUrl}#profile`,
      url: canonicalUrl,
      name: fullTitle,
      description: siteDesc,
      inLanguage: lang,
      mainEntity: { '@id': personId },
      isPartOf: { '@id': websiteId },
    });
  } else if (sectionKey === 'blog' && pageMeta?.date) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: pageMeta.title || fullTitle,
      description: siteDesc,
      datePublished: toIsoDate(pageMeta.date),
      dateModified: toIsoDate(pageMeta.updated || pageMeta.date),
      wordCount: wordCount || undefined,
      inLanguage: lang,
      image: ogImageUrl || `${siteBaseUrl}/card.png`,
      author: { '@id': personId },
      publisher: { '@id': personId },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      isPartOf: { '@id': websiteId },
    });
  } else if (sectionKey === 'projects' && pageMeta?.date) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: pageMeta.title || fullTitle,
      description: siteDesc,
      url: canonicalUrl,
      image: ogImageUrl || `${siteBaseUrl}/card.png`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Cross-platform',
      inLanguage: lang,
      datePublished: toIsoDate(pageMeta.date),
      author: { '@id': personId },
    });
  } else {
    graph.push({
      '@type': sectionKey === 'blog' ? 'Blog' : 'CollectionPage',
      '@id': `${canonicalUrl}#page`,
      url: canonicalUrl,
      name: fullTitle,
      description: siteDesc,
      inLanguage: lang,
      isPartOf: { '@id': websiteId },
    });
  }

  const is404 = currentPath === '/404.html' || currentPath === '/cs/404.html';
  if (!isHome && !is404) {
    const homeLabel = lang === 'cs' ? 'Domů' : 'Home';
    const homeUrl = lang === 'en' ? `${siteBaseUrl}/` : `${siteBaseUrl}/${lang}/`;
    const items = [{ '@type': 'ListItem', position: 1, name: homeLabel, item: homeUrl }];
    if (pageMeta && sectionKey) {
      const secUrl = lang === 'en' ? `${siteBaseUrl}/${sectionKey}/` : `${siteBaseUrl}/${lang}/${sectionKey}/`;
      items.push({ '@type': 'ListItem', position: 2, name: sectionTitle || sectionKey, item: secUrl });
      items.push({ '@type': 'ListItem', position: 3, name: pageMeta.title || fullTitle, item: canonicalUrl });
    } else {
      items.push({ '@type': 'ListItem', position: 2, name: sectionTitle || fullTitle, item: canonicalUrl });
    }
    graph.push({ '@type': 'BreadcrumbList', itemListElement: items });
  }

  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/<\/script/gi, '<\\/script');
  return `<script type="application/ld+json">${json}</script>`;
}

function buildPageHtml({
  config,
  lang,
  strings,
  allI18n,
  currentPath,
  title,
  description,
  mainHtml,
  translations = [],
  pageMeta = null,
  sectionKey = '',
  sectionTitle = '',
  wordCount = 0,
  ogImagePath = '/card.png',
}) {
  const defaultLang = config.default_language || 'en';
  const siteBaseUrl = getSiteBaseUrl(config);
  const langCfg = lang === defaultLang ? config : { ...config, ...(config.languages?.[lang] || {}) };
  const siteTitle = langCfg.title || config.title;
  const siteDesc = description || langCfg.description || config.description;

  const baseLangPath = lang === defaultLang ? '/' : `/${lang}/`;
  let fullTitle = lang === 'cs'
    ? `${siteTitle} – Softwarový vývojář a osobní blog`
    : `${siteTitle} – Software Engineer & Personal Blog`;
  if (currentPath !== baseLangPath && title) {
    const sep = ` ${config.extra?.title_separator || '-'} `;
    fullTitle = `${title}${sep}${siteTitle}`;
  }

  const canonicalUrl = `${siteBaseUrl}${currentPath}`;
  const cardImageUrl = `${siteBaseUrl}${ogImagePath.startsWith('/') ? ogImagePath : `/${ogImagePath}`}`;
  const ogLocale = translate('date_locale', lang, strings, { def: lang === 'cs' ? 'cs_CZ' : 'en_US' });
  const altLocale = lang === 'cs' ? 'en_US' : 'cs_CZ';

  const accent = config.extra?.accent_color || '#ED2100';
  const accentDark = config.extra?.accent_color_dark || accent;
  const defaultTheme = config.extra?.default_theme;
  const themeAttr = defaultTheme ? `data-theme="${escapeHtml(defaultTheme)}"` : '';

  const styles = ['style.css', 'icons.css', ...(config.extra?.styles || [])];
  const scripts = [
    'closable.js',
    ...(config.extra?.show_copy_button ? ['copy-button.js'] : []),
    ...(config.build_search_index ? ['fuse.js', 'search-fuse.js'] : []),
    ...(config.extra?.nav?.show_theme_switcher !== false ? ['theme-switcher.js'] : []),
    ...(config.extra?.scripts || []),
  ];

  const langRedirectScript = currentPath === '/' ? `
  <script>
    (function () {
      try {
        var p = window.location.pathname;
        if (p !== "/" && p !== "/index.html") return;
        var pref = localStorage.getItem("preferred_lang");
        if (pref === "en") return;
        var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
        var isCzSk = langs.some(function (l) { return /^(cs|sk)\\b/i.test(l || ""); });
        if (pref === "cs" || (!pref && isCzSk)) {
          window.location.replace("/cs/");
        }
      } catch (e) {}
    })();
  </script>` : '';

  const hreflangLinks = [
    ...translations.map(
      (tr) => `<link rel="alternate" hreflang="${escapeHtml(tr.lang)}" href="${escapeHtml(`${siteBaseUrl}${tr.path}`)}" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(siteBaseUrl)}/" />`,
  ].join('\n  ');

  const navHtml = buildNavHtml({ config, lang, currentPath, strings, allI18n });
  const footerHtml = buildFooterHtml({ config, lang, currentPath, strings });
  const jsonLdHtml = buildJsonLd({
    siteBaseUrl,
    canonicalUrl,
    lang,
    fullTitle,
    siteDesc,
    currentPath,
    sectionKey,
    pageMeta,
    wordCount,
    sectionTitle,
    ogImageUrl: cardImageUrl,
  });

  const extraFeatures = `
  ${config.extra?.show_copy_button ? `<span id="copy-code-text" class="hidden">${escapeHtml(translate('copy_code', lang, strings, { def: 'Copy Code' }))}</span>` : ''}
  ${config.build_search_index ? `
    <span id="search-index" class="hidden">/search_index.${escapeHtml(lang)}.json</span>
    <span id="more-matches-text" class="hidden">${escapeHtml(translate('more_matches', lang, strings, { def: '$MATCHES more matches' }))}</span>
  ` : ''}
  <style type="text/css">
    :root {
      --alert-note-text: "${escapeHtml(translate('alert_note', lang, strings, { def: 'Note' }))}";
      --alert-tip-text: "${escapeHtml(translate('alert_tip', lang, strings, { def: 'Tip' }))}";
      --alert-important-text: "${escapeHtml(translate('alert_important', lang, strings, { def: 'Important' }))}";
      --alert-warning-text: "${escapeHtml(translate('alert_warning', lang, strings, { def: 'Warning' }))}";
      --alert-caution-text: "${escapeHtml(translate('alert_caution', lang, strings, { def: 'Caution' }))}";
    }
  </style>`;

  const is404 = currentPath === '/404.html' || currentPath === '/cs/404.html';
  return `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="${escapeHtml(lang)}" ${themeAttr}>
<head>
  <meta charset="UTF-8" />
  <meta name="description" content="${escapeHtml(siteDesc)}" />
  <meta name="author" content="${escapeHtml(config.author || 'Dany Chaker')}" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="${is404 ? 'noindex, nofollow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'}" />
  <meta name="google-site-verification" content="Z3MCNlM8JOHpfQW6532coh0Uhu5f9SuElZEMO5NQuwc" />
  <meta name="theme-color" content="${escapeHtml(accent)}" />
  <meta name="theme-color" content="${escapeHtml(accentDark)}" media="(prefers-color-scheme:dark)" />
  <title>${escapeHtml(fullTitle)}</title>
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  ${hreflangLinks}
  ${langRedirectScript}
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="alternate" type="application/atom+xml" title="${escapeHtml(siteTitle)} - Atom Feed" href="${lang === defaultLang ? '/atom.xml' : `/${lang}/atom.xml`}" />
  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(siteTitle)} - RSS Feed" href="${lang === defaultLang ? '/rss.xml' : `/${lang}/rss.xml`}" />
  <link rel="alternate" type="text/plain" title="LLM Context (llms.txt)" href="${escapeHtml(siteBaseUrl)}/llms.txt" />
  <style type="text/css">
    :root { --accent-color: ${escapeHtml(accent)}; }
    [data-theme="dark"] { --accent-color: ${escapeHtml(accentDark)}; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { --accent-color: ${escapeHtml(accentDark)}; }
    }
  </style>
  ${styles.map((s) => `<link type="text/css" rel="stylesheet" href="/${escapeHtml(s)}" />`).join('\n  ')}
  ${scripts.map((s) => `<script type="text/javascript" defer src="/${escapeHtml(s)}"></script>`).join('\n  ')}
  <meta property="og:site_name" content="${escapeHtml(siteTitle)}" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:description" content="${escapeHtml(siteDesc)}" />
  <meta property="og:image" content="${escapeHtml(cardImageUrl)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeHtml(title || siteTitle)}" />
  <meta property="og:locale" content="${escapeHtml(ogLocale)}" />
  <meta property="og:locale:alternate" content="${escapeHtml(altLocale)}" />
  ${pageMeta?.date ? `
  <meta property="og:type" content="article" />
  <meta property="article:published_time" content="${escapeHtml(toIsoDate(pageMeta.date))}" />
  <meta property="article:modified_time" content="${escapeHtml(toIsoDate(pageMeta.updated || pageMeta.date))}" />
  <meta property="article:author" content="${escapeHtml(config.author || 'Dany Chaker')}" />` : `
  <meta property="og:type" content="${sectionKey === 'about' ? 'profile' : 'website'}" />`}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(siteDesc)}" />
  <meta name="twitter:site" content="@sdragonex" />
  <meta name="twitter:creator" content="@sdragonex" />
  <meta name="twitter:image" content="${escapeHtml(cardImageUrl)}" />
  ${jsonLdHtml}
</head>
<body id="top">
  ${navHtml}
  <main id="main-content">
    ${mainHtml}
  </main>
  ${footerHtml}
  ${extraFeatures}
</body>
</html>
`;
}

function collectContent(config) {
  const defaultLang = config.default_language || 'en';
  const sections = new Map(); // key: `${lang}:${sectionSlug}`
  const pages = [];

  function walk(dir, relDir = '') {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, relDir ? `${relDir}/${entry.name}` : entry.name);
      } else if (entry.name.endsWith('.md')) {
        const match = entry.name.match(/^(_?index)(?:\.([a-z-]+))?\.md$/i);
        if (!match) continue;
        const kind = match[1] === '_index' ? 'section' : 'page';
        const lang = match[2] || defaultLang;
        const raw = fs.readFileSync(fullPath, 'utf-8');
        const { meta, body } = parseFrontmatter(raw);
        const { html, headings } = renderShortcodesAndMarkdown(body, {
          insertAnchorLinks: Boolean(meta.insert_anchor_links),
        });
        const plainText = stripHtml(html);
        const wordCount = plainText ? plainText.split(/\s+/).length : 0;
        const readingTime = Math.max(1, Math.ceil(wordCount / 200));

        const urlPath =
          lang === defaultLang
            ? relDir ? `/${relDir}/` : '/'
            : relDir ? `/${lang}/${relDir}/` : `/${lang}/`;

        const fileMtime = fs.statSync(fullPath).mtime;

        const item = {
          kind,
          lang,
          relDir,
          sectionKey: relDir.split('/')[0] || '',
          urlPath,
          meta,
          html,
          plainText,
          wordCount,
          headings,
          readingTime,
          dateObj: meta.date ? new Date(meta.date) : null,
          updatedObj: meta.updated ? new Date(meta.updated) : (meta.date ? new Date(meta.date) : null),
          fileMtime,
          weight: typeof meta.weight === 'number' ? meta.weight : Number.MAX_SAFE_INTEGER,
        };

        if (kind === 'section') {
          sections.set(`${lang}:${relDir}`, item);
        } else {
          pages.push(item);
        }
      }
    }
  }

  walk(CONTENT_DIR);
  return { sections, pages };
}

function renderArticleListItems(items, lang, strings, config) {
  const sep = config.extra?.separator || '•';
  return `<div id="article-list">
    ${items.map((p) => {
      let articleType = '';
      let articleLabel = '';
      if (p.meta.draft) {
        articleType = 'draft';
        articleLabel = translate('drafted', lang, strings, { def: 'Drafted' });
      } else if (p.meta.extra?.archive) {
        articleType = 'archive';
        articleLabel = translate('archived', lang, strings, { def: 'Archived' });
      } else if (p.meta.extra?.featured) {
        articleType = 'featured';
        articleLabel = translate('featured', lang, strings, { def: 'Featured' });
      } else if (p.meta.extra?.hot) {
        articleType = 'hot';
        articleLabel = translate('hot', lang, strings, { def: 'Hot' });
      } else if (p.meta.extra?.poor) {
        articleType = 'poor';
        articleLabel = translate('poor', lang, strings, { def: 'Poor' });
      }

      const badge = articleType
        ? `<span class="badge"><i class="icon"></i>${escapeHtml(articleLabel)}</span>`
        : '';

      const descHtml = p.meta.description ? renderInlineMarkdown(p.meta.description) : '';
      const authors = Array.isArray(p.meta.authors) && p.meta.authors.length > 0
        ? `<span> ${escapeHtml(sep)} ${escapeHtml(translate('by_author', lang, strings, { def: 'By $AUTHOR' }).replace('$AUTHOR', p.meta.authors.join(', ')))}</span>`
        : '';

      const dateHtml = p.meta.date ? `
        <div class="details">
          <small>
            <time datetime="${escapeHtml(toIsoDate(p.meta.date))}" pubdate>${escapeHtml(formatDate(p.meta.date, lang))}</time>
            ${authors}
          </small>
        </div>` : '';

      return `<article ${articleType ? `class="${articleType}"` : ''}>
        <a href="${escapeHtml(p.urlPath)}"></a>
        ${badge}
        <h3>${escapeHtml(p.meta.title || '')}</h3>
        ${descHtml}
        ${dateHtml}
      </article>`;
    }).join('\n')}
  </div>`;
}

function renderTocHtml(headings, listTag = 'ul') {
  if (!Array.isArray(headings) || headings.length === 0) return '';
  const minLevel = Math.min(...headings.map((h) => h.level));
  const groups = [];
  for (const h of headings) {
    if (h.level <= minLevel || groups.length === 0) {
      groups.push({ item: h, children: [] });
    } else {
      groups[groups.length - 1].children.push(h);
    }
  }
  return `<${listTag}>
    ${groups.map((g) => `<li>
      <a href="${escapeHtml(g.item.permalink)}">${escapeHtml(g.item.title)}</a>
      ${g.children.length > 0 ? `<${listTag}>
        ${g.children.map((c) => `<li><a href="${escapeHtml(c.permalink)}">${escapeHtml(c.title)}</a></li>`).join('\n        ')}
      </${listTag}>` : ''}
    </li>`).join('\n    ')}
  </${listTag}>`;
}

function renderArticlePage(page, lang, strings, config, prevPage, nextPage) {
  const sep = config.extra?.separator || '•';
  const dateHtml = page.meta.date ? `
    <p><small>
      <time datetime="${escapeHtml(toIsoDate(page.meta.date))}">
        ${escapeHtml(translate('published', lang, strings, { def: 'Published on' }))} ${escapeHtml(formatDate(page.meta.date, lang))}
      </time>
      ${page.meta.updated ? `<span> ${escapeHtml(sep)} </span><time datetime="${escapeHtml(toIsoDate(page.meta.updated))}">${escapeHtml(translate('updated', lang, strings, { def: 'Updated on' }))} ${escapeHtml(formatDate(page.meta.updated, lang))}</time>` : ''}
    </small></p>` : '';

  const authors = Array.isArray(page.meta.authors) && page.meta.authors.length > 0
    ? `<span>${escapeHtml(translate('by_author', lang, strings, { def: 'By $AUTHOR' }).replace('$AUTHOR', page.meta.authors.join(', ')))}</span>`
    : '';

  const readTime = config.extra?.show_reading_time
    ? `<span>${escapeHtml(translate('minutes_read', lang, strings, { number: page.readingTime, def: '$NUMBER minute read' }))}</span>`
    : '';

  const metaLine = (authors || readTime) ? `
    <p><small>
      ${authors}
      ${authors && readTime ? `<span> ${escapeHtml(sep)} </span>` : ''}
      ${readTime}
    </small></p>` : '';

  const tocTitle = escapeHtml(translate('table_of_contents', lang, strings, { def: 'Table of Contents' }));
  const tocListTag = page.meta.extra?.toc_ordered ? 'ol' : 'ul';
  const showToc = Array.isArray(page.headings) && page.headings.length > 0 && page.meta.toc !== false && page.meta.extra?.toc !== false;
  const tocButtonHtml = showToc ? `
    <details id="toc" class="closable">
      <summary title="${tocTitle}"><i class="icon"></i></summary>
      <div>
        <strong class="title">${tocTitle}</strong>
        <div>
          ${renderTocHtml(page.headings, tocListTag)}
        </div>
      </div>
    </details>` : '';

  const postNav = (prevPage || nextPage) ? `
    <hr />
    <nav id="post-nav">
      ${prevPage ? `<a class="post-nav-item post-nav-prev" href="${escapeHtml(prevPage.urlPath)}"><div class="nav-arrow">${escapeHtml(translate('previous', lang, strings, { def: 'Previous' }))}</div><span class="post-title">${escapeHtml(prevPage.meta.title)}</span></a>` : ''}
      ${nextPage ? `<a class="post-nav-item post-nav-next" href="${escapeHtml(nextPage.urlPath)}"><div class="nav-arrow">${escapeHtml(translate('next', lang, strings, { def: 'Next' }))}</div><span class="post-title">${escapeHtml(nextPage.meta.title)}</span></a>` : ''}
    </nav>` : '';

  return `<article>
    <div id="heading">
      ${dateHtml}
      <h1>${escapeHtml(page.meta.title || '')}</h1>
      ${metaLine}
    </div>
    <div id="buttons-container">
      ${tocButtonHtml}
      <a id="go-to-top" href="#top" title="${escapeHtml(translate('go_to_top', lang, strings, { def: 'Go to Top' }))}"><i class="icon"></i></a>
    </div>
    ${page.html}
  </article>
  ${postNav}`;
}

function renderPaginatorHtml({ sectionUrl, pageIdx, totalPagers, lang, strings }) {
  if (totalPagers <= 1) return '';
  const getPagerUrl = (num) => (num === 1 ? sectionUrl : `${sectionUrl}page/${num}/`);
  const firstLabel = escapeHtml(translate('first', lang, strings, { def: 'First' }));
  const prevLabel = escapeHtml(translate('previous', lang, strings, { def: 'Previous' }));
  const nextLabel = escapeHtml(translate('next', lang, strings, { def: 'Next' }));
  const lastLabel = escapeHtml(translate('last', lang, strings, { def: 'Last' }));

  const firstEl = pageIdx > 1
    ? `<a id="paginator-first" href="${escapeHtml(getPagerUrl(1))}" title="${firstLabel}"><i class="icon"></i></a>`
    : `<span id="paginator-first" title="${firstLabel}"><i class="icon"></i></span>`;
  const prevEl = pageIdx > 1
    ? `<a id="paginator-previous" href="${escapeHtml(getPagerUrl(pageIdx - 1))}" title="${prevLabel}"><i class="icon"></i></a>`
    : `<span id="paginator-previous" title="${prevLabel}"><i class="icon"></i></span>`;
  const nextEl = pageIdx < totalPagers
    ? `<a id="paginator-next" href="${escapeHtml(getPagerUrl(pageIdx + 1))}" title="${nextLabel}"><i class="icon"></i></a>`
    : `<span id="paginator-next" title="${nextLabel}"><i class="icon"></i></span>`;
  const lastEl = pageIdx < totalPagers
    ? `<a id="paginator-last" href="${escapeHtml(getPagerUrl(totalPagers))}" title="${lastLabel}"><i class="icon"></i></a>`
    : `<span id="paginator-last" title="${lastLabel}"><i class="icon"></i></span>`;

  return `<nav id="paginator">
    ${firstEl}
    ${prevEl}
    <span id="paginator-counter">${pageIdx}/${totalPagers}</span>
    ${nextEl}
    ${lastEl}
  </nav>`;
}

function writeHtmlFile(urlPath, html) {
  const rel = urlPath.replace(/^\/+/, '');
  const outDir = path.join(PUBLIC_DIR, rel);
  ensureDir(outDir);
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
}

function generateFeeds(lang, articles, config) {
  const baseUrl = (config.base_url || 'https://sdragonex.github.io/').replace(/\/$/, '');
  const title = (lang === config.default_language ? config.title : config.languages?.[lang]?.title) || config.title;
  const latestMs = articles.reduce((max, a) => {
    const t = new Date(a.meta.updated || a.meta.date || 0).getTime();
    return Number.isNaN(t) ? max : Math.max(max, t);
  }, 0);
  const updated = latestMs > 0 ? new Date(latestMs).toISOString() : new Date().toISOString();

  const atom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${escapeHtml(lang)}">
  <title>${escapeHtml(title)}</title>
  <link rel="self" type="application/atom+xml" href="${baseUrl}${lang === config.default_language ? '' : `/${lang}`}/atom.xml"/>
  <link rel="alternate" type="text/html" href="${baseUrl}${lang === config.default_language ? '/' : `/${lang}/`}"/>
  <updated>${updated}</updated>
  <id>${baseUrl}${lang === config.default_language ? '/' : `/${lang}/`}</id>
  ${articles.map((a) => `<entry>
    <title>${escapeHtml(a.meta.title)}</title>
    <link rel="alternate" href="${baseUrl}${escapeHtml(a.urlPath)}"/>
    <id>${baseUrl}${escapeHtml(a.urlPath)}</id>
    <published>${toIsoDate(a.meta.date)}</published>
    <updated>${toIsoDate(a.meta.updated || a.meta.date)}</updated>
    <summary>${escapeHtml(a.meta.description || '')}</summary>
  </entry>`).join('\n  ')}
</feed>`;

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeHtml(title)}</title>
    <link>${baseUrl}${lang === config.default_language ? '/' : `/${lang}/`}</link>
    <description>${escapeHtml(config.description || '')}</description>
    ${articles.map((a) => `<item>
      <title>${escapeHtml(a.meta.title)}</title>
      <link>${baseUrl}${escapeHtml(a.urlPath)}</link>
      <guid isPermaLink="true">${baseUrl}${escapeHtml(a.urlPath)}</guid>
      <description>${escapeHtml(a.meta.description || '')}</description>
      <pubDate>${a.dateObj ? a.dateObj.toUTCString() : ''}</pubDate>
    </item>`).join('\n    ')}
  </channel>
</rss>`;

  const outBase = lang === config.default_language ? PUBLIC_DIR : path.join(PUBLIC_DIR, lang);
  ensureDir(outBase);
  fs.writeFileSync(path.join(outBase, 'atom.xml'), atom, 'utf-8');
  fs.writeFileSync(path.join(outBase, 'rss.xml'), rss, 'utf-8');
}

function build() {
  cleanDir(PUBLIC_DIR);

  const config = loadTomlSafe(path.join(ROOT, 'config.toml'));
  const defaultLang = config.default_language || 'en';
  const langs = [...new Set([defaultLang, ...Object.keys(config.languages || {})])];

  const allI18n = {};
  for (const l of langs) {
    allI18n[l] = loadI18n(l);
  }

  // 1. Copy static assets (theme first, then site overrides)
  copyDirRecursive(THEME_STATIC_DIR, PUBLIC_DIR);
  copyDirRecursive(STATIC_DIR, PUBLIC_DIR);

  // 2. Compile Sass stylesheets
  for (const scssName of ['style.scss', 'icons.scss', 'fonts.scss']) {
    const scssPath = path.join(THEME_SASS_DIR, scssName);
    if (fs.existsSync(scssPath)) {
      const result = sass.compile(scssPath, {
        style: 'compressed',
        loadPaths: [THEME_SASS_DIR],
      });
      const outName = scssName.replace(/\.scss$/, '.css');
      fs.writeFileSync(path.join(PUBLIC_DIR, outName), result.css, 'utf-8');
    }
  }

  // 3. Parse content (exclude drafts in production builds unless BUILD_DRAFTS=true)
  const { sections, pages: allParsedPages } = collectContent(config);
  const pages = process.env.BUILD_DRAFTS === 'true'
    ? allParsedPages
    : allParsedPages.filter((p) => !p.meta.draft);

  // 4. Render sections and pages per language
  for (const lang of langs) {
    const strings = allI18n[lang];
    const langSections = [...sections.values()].filter((s) => s.lang === lang);
    const langPages = pages.filter((p) => p.lang === lang);
    const searchDocs = [];

    for (const section of langSections) {
      const childPages = langPages.filter((p) => p.sectionKey === section.relDir);
      if (section.meta.sort_by === 'weight') {
        childPages.sort((a, b) => a.weight - b.weight);
      } else {
        childPages.sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0));
      }

      const translations = langs
        .filter((l) => sections.has(`${l}:${section.relDir}`))
        .map((l) => ({ lang: l, path: sections.get(`${l}:${section.relDir}`).urlPath }));

      const sectionOgPath = generateOgCardPng({ section, lang, strings, config });

      if (section.relDir === '') {
        const latestPosts = langPages
          .filter((p) => p.sectionKey === 'blog')
          .sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0))
          .slice(0, 3);
        const latestHeading = lang === 'cs' ? 'Poslední zápisky' : 'Latest Notes';
        const allLinkLabel = lang === 'cs' ? 'Všechny články →' : 'All posts →';
        const blogHref = lang === defaultLang ? '/blog/' : `/${lang}/blog/`;
        const latestBlock = latestPosts.length > 0 ? `
          <div class="home-latest-header">
            <h2>${escapeHtml(latestHeading)}</h2>
            <a class="home-latest-all" href="${escapeHtml(blogHref)}">${escapeHtml(allLinkLabel)}</a>
          </div>
          ${renderArticleListItems(latestPosts, lang, strings, config)}` : '';
        const mainHtml = `${section.html}\n${latestBlock}`;
        const html = buildPageHtml({
          config,
          lang,
          strings,
          allI18n,
          currentPath: section.urlPath,
          title: section.meta.title,
          description: section.meta.description,
          mainHtml,
          translations,
          sectionKey: section.relDir,
          sectionTitle: section.meta.title,
          wordCount: section.wordCount,
          ogImagePath: sectionOgPath,
        });
        writeHtmlFile(section.urlPath, html);
      } else if (section.meta.template === 'article_list.html') {
        const countText = translate('posts', lang, strings, {
          number: childPages.length,
          def: '$NUMBER posts in total',
        });
        const perPage = Number(section.meta.paginate_by) > 0 ? Math.floor(Number(section.meta.paginate_by)) : 0;
        const totalPagers = perPage > 0 ? Math.max(1, Math.ceil(childPages.length / perPage)) : 1;

        for (let pageIdx = 1; pageIdx <= totalPagers; pageIdx++) {
          const pageItems = perPage > 0
            ? childPages.slice((pageIdx - 1) * perPage, pageIdx * perPage)
            : childPages;
          const pagerUrl = pageIdx === 1 ? section.urlPath : `${section.urlPath}page/${pageIdx}/`;
          const paginatorHtml = renderPaginatorHtml({
            sectionUrl: section.urlPath,
            pageIdx,
            totalPagers,
            lang,
            strings,
          });
          const mainHtml = `
            <h1>${escapeHtml(section.meta.title || '')}</h1>
            ${pageIdx === 1 ? section.html : ''}
            <p><small>${escapeHtml(countText)}</small></p>
            ${renderArticleListItems(pageItems, lang, strings, config)}
            ${paginatorHtml}`;

          const pagerTranslations = langs
            .filter((l) => sections.has(`${l}:${section.relDir}`))
            .map((l) => {
              const otherSection = sections.get(`${l}:${section.relDir}`);
              const otherCount = pages.filter((p) => p.lang === l && p.sectionKey === section.relDir).length;
              const otherPerPage = Number(otherSection.meta.paginate_by) > 0 ? Math.floor(Number(otherSection.meta.paginate_by)) : 0;
              const otherTotal = otherPerPage > 0 ? Math.max(1, Math.ceil(otherCount / otherPerPage)) : 1;
              const targetPath = pageIdx > 1 && pageIdx <= otherTotal
                ? `${otherSection.urlPath}page/${pageIdx}/`
                : otherSection.urlPath;
              return { lang: l, path: targetPath };
            });

          const html = buildPageHtml({
            config,
            lang,
            strings,
            allI18n,
            currentPath: pagerUrl,
            title: section.meta.title,
            description: section.meta.description,
            mainHtml,
            translations: pagerTranslations,
            sectionKey: section.relDir,
            sectionTitle: section.meta.title,
            wordCount: section.wordCount,
            ogImagePath: sectionOgPath,
          });
          writeHtmlFile(pagerUrl, html);
        }
      } else {
        const mainHtml = `
          <h1>${escapeHtml(section.meta.title || '')}</h1>
          ${section.html}`;
        const html = buildPageHtml({
          config,
          lang,
          strings,
          allI18n,
          currentPath: section.urlPath,
          title: section.meta.title,
          description: section.meta.description,
          mainHtml,
          translations,
          sectionKey: section.relDir,
          sectionTitle: section.meta.title,
          wordCount: section.wordCount,
          ogImagePath: sectionOgPath,
        });
        writeHtmlFile(section.urlPath, html);
      }

      const secMeta = getSearchSectionMeta(section.relDir, lang, section.meta.title, false);
      searchDocs.push({
        url: section.urlPath,
        title: section.meta.title || config.title,
        description: section.meta.description || '',
        body: section.plainText,
        section: secMeta.section,
        sectionLabel: secMeta.sectionLabel,
      });

      // Render child pages in this section
      childPages.forEach((page, idx) => {
        const higher = idx > 0 ? childPages[idx - 1] : null;
        const lower = idx < childPages.length - 1 ? childPages[idx + 1] : null;
        const pageMain = renderArticlePage(page, lang, strings, config, higher, lower);

        const ogImagePath = (page.sectionKey === 'blog' || page.sectionKey === 'projects')
          ? generateOgCardPng({ page, lang, strings, config })
          : sectionOgPath;

        const pageTranslations = langs
          .map((l) => pages.find((p) => p.lang === l && p.relDir === page.relDir))
          .filter(Boolean)
          .map((p) => ({ lang: p.lang, path: p.urlPath }));

        const pageHtml = buildPageHtml({
          config,
          lang,
          strings,
          allI18n,
          currentPath: page.urlPath,
          title: page.meta.title,
          description: page.meta.description,
          mainHtml: pageMain,
          translations: pageTranslations,
          pageMeta: page.meta,
          sectionKey: page.sectionKey,
          sectionTitle: section.meta.title,
          wordCount: page.wordCount,
          ogImagePath,
        });

        writeHtmlFile(page.urlPath, pageHtml);

        const pageSecMeta = getSearchSectionMeta(page.sectionKey, lang, section.meta.title, true);
        searchDocs.push({
          url: page.urlPath,
          title: page.meta.title || '',
          description: page.meta.description || '',
          body: page.plainText,
          section: pageSecMeta.section,
          sectionLabel: pageSecMeta.sectionLabel,
        });
      });
    }

    // Search index JSON (Fuse.js)
    if (config.build_search_index) {
      const indexJson = JSON.stringify(searchDocs);
      fs.writeFileSync(path.join(PUBLIC_DIR, `search_index.${lang}.json`), indexJson, 'utf-8');
      if (lang !== defaultLang) {
        const langDir = path.join(PUBLIC_DIR, lang);
        ensureDir(langDir);
        fs.writeFileSync(path.join(langDir, `search_index.${lang}.json`), indexJson, 'utf-8');
      }
    }

    // Feeds (published blog posts + dated project write-ups)
    const feedItems = langPages
      .filter((p) => (p.sectionKey === 'blog' || p.sectionKey === 'projects') && p.dateObj)
      .sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0));
    generateFeeds(lang, feedItems, config);
  }

  // 5. Generate sitemap.xml (with hreflang alternates) and llms.txt / llms-full.txt
  const siteBaseUrl = getSiteBaseUrl(config);
  const sitemapEntries = [];
  for (const section of sections.values()) {
    const alts = langs
      .filter((l) => sections.has(`${l}:${section.relDir}`))
      .map((l) => ({ lang: l, href: `${siteBaseUrl}${sections.get(`${l}:${section.relDir}`).urlPath}` }));
    if (sections.has(`${defaultLang}:${section.relDir}`)) {
      alts.push({ lang: 'x-default', href: `${siteBaseUrl}${sections.get(`${defaultLang}:${section.relDir}`).urlPath}` });
    }

    const relevantPages = section.relDir === ''
      ? pages.filter((p) => p.lang === section.lang)
      : pages.filter((p) => p.lang === section.lang && p.sectionKey === section.relDir);
    const candidateDates = [
      section.updatedObj,
      ...relevantPages.map((p) => p.updatedObj),
    ].filter((d) => d instanceof Date && !Number.isNaN(d.getTime()));
    const latestMs = candidateDates.reduce((max, d) => Math.max(max, d.getTime()), 0);
    const sectionLastMod = latestMs > 0
      ? new Date(latestMs).toISOString().split('T')[0]
      : section.fileMtime.toISOString().split('T')[0];

    sitemapEntries.push({
      loc: `${siteBaseUrl}${section.urlPath}`,
      lastmod: sectionLastMod,
      changefreq: section.relDir === '' || section.relDir === 'blog' ? 'weekly' : 'monthly',
      priority: section.relDir === '' ? '1.0' : section.relDir === 'about' || section.relDir === 'blog' ? '0.9' : '0.8',
      alts,
    });
  }
  for (const page of pages) {
    const alts = langs
      .map((l) => pages.find((p) => p.lang === l && p.relDir === page.relDir))
      .filter(Boolean)
      .map((p) => ({ lang: p.lang, href: `${siteBaseUrl}${p.urlPath}` }));
    const defPage = pages.find((p) => p.lang === defaultLang && p.relDir === page.relDir);
    if (defPage) {
      alts.push({ lang: 'x-default', href: `${siteBaseUrl}${defPage.urlPath}` });
    }
    const modDate = page.meta.updated || page.meta.date;
    sitemapEntries.push({
      loc: `${siteBaseUrl}${page.urlPath}`,
      lastmod: modDate ? toIsoDate(modDate).split('T')[0] : page.fileMtime.toISOString().split('T')[0],
      changefreq: 'monthly',
      priority: page.sectionKey === 'blog' ? '0.8' : '0.7',
      alts,
    });
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.map((u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${escapeHtml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
${u.alts.map((a) => `    <xhtml:link rel="alternate" hreflang="${escapeHtml(a.lang)}" href="${escapeHtml(a.href)}" />`).join('\n')}
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  const enBlogs = pages.filter((p) => p.lang === 'en' && p.sectionKey === 'blog')
    .sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0));
  const csBlogs = pages.filter((p) => p.lang === 'cs' && p.sectionKey === 'blog')
    .sort((a, b) => (b.dateObj?.getTime() || 0) - (a.dateObj?.getTime() || 0));
  const enProjects = pages.filter((p) => p.lang === 'en' && p.sectionKey === 'projects')
    .sort((a, b) => a.weight - b.weight);
  const csProjects = pages.filter((p) => p.lang === 'cs' && p.sectionKey === 'projects')
    .sort((a, b) => a.weight - b.weight);
  const enInterests = sections.get('en:interests');
  const csInterests = sections.get('cs:interests');
  const enInteresting = sections.get('en:interesting');
  const csInteresting = sections.get('cs:interesting');

  const llmsTxt = `# Dany Chaker

> Personal website, engineering profile, software projects, and bilingual (EN/CS) technical notebook of Dany Chaker, a software developer based in Brno, Czechia (IT Specialist Assistant at HBH Projekt spol. s r.o., student at SŠTE Brno).

- Website (EN): ${siteBaseUrl}/
- Website (CS): ${siteBaseUrl}/cs/
- About / Profile (EN): ${siteBaseUrl}/about/
- O mně / Profil (CS): ${siteBaseUrl}/cs/about/
- Projects (EN / CS): ${siteBaseUrl}/projects/ | ${siteBaseUrl}/cs/projects/
- Blog (EN / CS): ${siteBaseUrl}/blog/ | ${siteBaseUrl}/cs/blog/
- What I'm Into / Co mě baví (EN / CS): ${siteBaseUrl}/interests/ | ${siteBaseUrl}/cs/interests/
- Interesting / Zajímavosti (EN / CS): ${siteBaseUrl}/interesting/ | ${siteBaseUrl}/cs/interesting/
- Full LLM Digest: ${siteBaseUrl}/llms-full.txt
- Sitemap: ${siteBaseUrl}/sitemap.xml
- Atom Feed (EN / CS): ${siteBaseUrl}/atom.xml | ${siteBaseUrl}/cs/atom.xml
- RSS Feed (EN / CS): ${siteBaseUrl}/rss.xml | ${siteBaseUrl}/cs/rss.xml

## Core Profile & Stack
- Role: Software Developer & IT Specialist Assistant at HBH Projekt spol. s r.o. (Brno, Czechia)
- Education: Information Technology (18-20-M/01), SŠTE Brno (Olomoucká)
- Primary Stack: C# (.NET), Python, Flutter, Dart, JavaScript, HTML5, CSS3, Sass, React, Tailwind CSS, PostgreSQL, Supabase, Linux/WSL
- Certifications: Cisco JavaScript Essentials 1, CSS Essentials, HTML Essentials, IT Essentials, Python Essentials 1 & 2
- Socials: GitHub (https://github.com/SDragonex), LinkedIn (https://linkedin.com/in/danychaker), X (https://x.com/sdragonex), Instagram (https://instagram.com/chaker.dany), Steam (https://steamcommunity.com/id/dragonexcz/)

## Featured Projects (EN)
${enProjects.map((p) => `- [${p.meta.title}](${siteBaseUrl}${p.urlPath}): ${p.meta.description || ''}`).join('\n')}

## Blog Posts (EN)
${enBlogs.map((p) => `- [${p.meta.title}](${siteBaseUrl}${p.urlPath}) (${p.meta.date ? toIsoDate(p.meta.date).split('T')[0] : ''}): ${p.meta.description || ''}`).join('\n')}

## Interests & Curated Links (EN)
- [${enInterests?.meta.title || "What I'm Into"}](${siteBaseUrl}/interests/): ${enInterests?.meta.description || ''}
- [${enInteresting?.meta.title || 'Interesting'}](${siteBaseUrl}/interesting/): ${enInteresting?.meta.description || ''}

## Projekty (CS)
${csProjects.map((p) => `- [${p.meta.title}](${siteBaseUrl}${p.urlPath}): ${p.meta.description || ''}`).join('\n')}

## Články na blogu (CS)
${csBlogs.map((p) => `- [${p.meta.title}](${siteBaseUrl}${p.urlPath}) (${p.meta.date ? toIsoDate(p.meta.date).split('T')[0] : ''}): ${p.meta.description || ''}`).join('\n')}

## Co mě baví & Zajímavosti (CS)
- [${csInterests?.meta.title || 'Co mě baví'}](${siteBaseUrl}/cs/interests/): ${csInterests?.meta.description || ''}
- [${csInteresting?.meta.title || 'Zajímavosti'}](${siteBaseUrl}/cs/interesting/): ${csInteresting?.meta.description || ''}
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8');

  const allDocs = [
    ...[...sections.values()],
    ...pages,
  ];
  const llmsFullTxt = `# Dany Chaker — Full Content Digest\n\n` + allDocs.map((doc) => {
    const title = doc.meta.title || 'Dany Chaker';
    const desc = doc.meta.description ? `\nSummary: ${doc.meta.description}` : '';
    const dateStr = doc.meta.date ? `\nDate: ${toIsoDate(doc.meta.date).split('T')[0]}` : '';
    return `## ${title} (${doc.lang})\nURL: ${siteBaseUrl}${doc.urlPath}${dateStr}${desc}\n\n${doc.plainText}\n\n---`;
  }).join('\n\n');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt, 'utf-8');

  // 6. Generate localized 404.html pages
  const notFoundTranslations = langs.map((l) => ({
    lang: l,
    path: l === defaultLang ? '/404.html' : `/${l}/404.html`,
  }));
  for (const l of langs) {
    const isCs = l === 'cs';
    const lStrings = allI18n[l];
    const lCfg = l === defaultLang ? config : { ...config, ...(config.languages?.[l] || {}) };
    const currentPath = l === defaultLang ? '/404.html' : `/${l}/404.html`;
    const homeHref = l === defaultLang ? '/' : `/${l}/`;
    const notFoundMain = `
      <picture>
        <source srcset="/404.png" media="(prefers-reduced-motion: reduce)" />
        <img id="not-found" class="pixels transparent no-hover" alt="404" decoding="async" loading="lazy" src="/404.gif" />
      </picture>
      <h1>${isCs ? 'Stránka nenalezena' : 'Page Not Found'}</h1>
      <p>${isCs ? 'Požadovaná stránka nebyla nalezena.' : 'The requested page could not be found.'}</p>
      <div class="buttons">
        <a href="${escapeHtml(homeHref)}">${isCs ? 'Zpět na úvod' : 'Go Home'}</a>
      </div>`;
    const notFoundHtml = buildPageHtml({
      config,
      lang: l,
      strings: lStrings,
      allI18n,
      currentPath,
      title: '404',
      description: lCfg.description || config.description,
      mainHtml: notFoundMain,
      translations: notFoundTranslations,
    });
    const outFile = l === defaultLang
      ? path.join(PUBLIC_DIR, '404.html')
      : path.join(PUBLIC_DIR, l, '404.html');
    ensureDir(path.dirname(outFile));
    fs.writeFileSync(outFile, notFoundHtml, 'utf-8');
  }

  console.log(`Built static site into ${PUBLIC_DIR}`);
}

build();
