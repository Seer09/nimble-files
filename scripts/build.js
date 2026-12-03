#!/usr/bin/env node
'use strict';

/**
 * nimble files — static builder
 *
 * Scans txt/ for markdown, resolves media from media/, and writes a
 * self-contained static site to _site/. No dependencies, no network.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const TXT_DIR = path.join(ROOT, 'txt');
const MEDIA_DIR = path.join(ROOT, 'media');
const SITE_DIR = path.join(ROOT, 'site');
const OUT_DIR = path.join(ROOT, '_site');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']);
const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogv']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac']);
const MEDIA_EXTS = new Set([...IMAGE_EXTS, ...VIDEO_EXTS, ...AUDIO_EXTS, '.pdf']);

const ARTICLE_EXTS = /\.(md|markdown|txt)$/i;

const warnings = [];

function warn(message) {
  warnings.push(String(message));
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeKey(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function slugify(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'file';
}

function stripOrderPrefix(value = '') {
  return String(value).replace(/^\s*\d{1,4}\s*[-_.–—)\]]\s*/, '');
}

function titleFromFilename(value = '') {
  const text = stripOrderPrefix(value)
    .replace(/[_]+/g, ' ')
    .replace(/\s*[-–—]\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 'Untitled';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function encodeRel(value = '') {
  const raw = String(value);
  const cut = raw.search(/[?#]/);
  const pathPart = cut === -1 ? raw : raw.slice(0, cut);
  const suffix = cut === -1 ? '' : raw.slice(cut);
  return pathPart
    .split('/')
    .map((segment) => (segment === '..' || segment === '.' ? segment : encodeURIComponent(segment)))
    .join('/') + suffix;
}

function walk(dir, { skip = new Set() } = {}) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full, { skip }));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files.sort((a, b) => a.localeCompare(b));
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function copyWithRetry(source, destination) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      fs.cpSync(source, destination, { recursive: true });
      return;
    } catch (error) {
      if (attempt === 5) throw error;
      sleepSync(120 * (attempt + 1));
    }
  }
}

function readJson(file, fallback) {
  try {
    return { ...fallback, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch (error) {
    warn(`Could not read ${path.relative(ROOT, file)}: ${error.message}`);
    return fallback;
  }
}

function addToMap(map, key, value) {
  if (!key) return;
  const normalized = key.toLowerCase();
  if (!map.has(normalized)) map.set(normalized, []);
  const list = map.get(normalized);
  if (!list.some((item) => item.rel === value.rel)) list.push(value);
}

function unquote(value = '') {
  const text = String(value).trim();
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    const inner = text.slice(1, -1);
    if (text.startsWith('"')) {
      try {
        return JSON.parse(text);
      } catch {
        return inner;
      }
    }
    return inner.replace(/\\'/g, "'");
  }
  return text;
}

function parseFrontmatter(raw) {
  const source = String(raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = source.split('\n');
  const fm = {};

  if (lines[0].trim() !== '---') {
    return { fm, body: source };
  }

  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---' || lines[i].trim() === '...') {
      end = i;
      break;
    }
  }

  if (end === -1) return { fm, body: source };

  for (const line of lines.slice(1, end)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const match = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();

    if (key === 'tags') {
      fm.tags = unquote(value)
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((tag) => unquote(tag.trim()))
        .filter(Boolean);
    } else if (key === 'draft' || key === 'hidedate') {
      fm[key === 'hidedate' ? 'hideDate' : key] = /^true$/i.test(value);
    } else if (key === 'order') {
      const order = Number(value);
      if (Number.isFinite(order)) fm.order = order;
    } else {
      fm[key] = unquote(value);
    }
  }

  return { fm, body: lines.slice(end + 1).join('\n') };
}

function stripInline(text = '') {
  return String(text)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstBlockText(body = '') {
  const blocks = String(body).replace(/\r\n?/g, '\n').split(/\n{2,}/);
  for (const block of blocks) {
    const text = block.trim();
    if (!text) continue;
    if (/^#{1,6}\s+/.test(text)) continue;
    if (/^\{add\s+/i.test(text)) continue;
    if (/^\{(?:https?:\/\/|[A-Za-z0-9_.-]+\.[A-Za-z]{2,}\/)\S*\}$/.test(text)) continue;
    if (/^!\[[^\]]*\]\([^)]*\)$/.test(text)) continue;
    if (/^(```|~~~)/.test(text)) continue;
    if (/^([-*_])(?:\s*\1){2,}$/.test(text)) continue;
    return text;
  }
  return String(body);
}

function makeExcerpt(body = '') {
  let text = firstBlockText(body)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/\\\([\s\S]*?\\\)/g, ' ')
    .replace(/\\\[[\s\S]*?\\\]/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\{add\s+[^}]*\}/gi, ' ')
    .replace(/^#{1,6}\s+/gm, ' ')
    .replace(/^\s*[-*+•·]\s+/gm, ' ')
    .replace(/^\s*\d+[.)]\s+/gm, ' ')
    .replace(/^\s*>\s?/gm, ' ')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length > 170) {
    text = text.slice(0, 170).replace(/\s+\S*$/, '').trim() + '…';
  }
  return text;
}

function searchableText(body = '') {
  return String(body)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\{add\s+[^}]*\}/gi, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/\\\([\s\S]*?\\\)/g, ' ')
    .replace(/\\\[[\s\S]*?\\\]/g, ' ')
    .replace(/^#{1,6}\s+/gm, ' ')
    .replace(/^\s*[-*+•·]\s+/gm, ' ')
    .replace(/^\s*\d+[.)]\s+/gm, ' ')
    .replace(/^\s*>\s?/gm, ' ')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(text = '') {
  const clean = String(text)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\{add\s+[^}]*\}/gi, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(/\\\([\s\S]*?\\\)/g, ' ')
    .replace(/\\\[[\s\S]*?\\\]/g, ' ')
    .replace(/[#>*_`~•·]/g, ' ');
  return clean.split(/\s+/).filter(Boolean).length;
}

function readingTime(body) {
  return Math.max(1, Math.ceil(countWords(body) / 220));
}

function parseDate(value) {
  const text = String(value).trim();
  const dateOnly = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

function padNumber(value, length = 2) {
  return String(value).padStart(length, '0');
}

function safeUrl(raw = '') {
  const url = String(raw).trim().replace(/^<|>$/g, '');
  if (!url) return '';
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^(#|\/|\.{0,2}\/)/.test(url)) return url;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
  return '';
}

function prettyUrl(url = '') {
  return String(url).replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

function domainOf(url = '') {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return 'link';
  }
}

function defaultLinkTitle(url = '') {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split('/').filter(Boolean);
    const last = parts.length ? decodeURIComponent(parts[parts.length - 1]) : '';
    if (last && last.length > 2 && !/^(watch|index|home)$/i.test(last)) {
      return humanizeMediaName(last);
    }
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return prettyUrl(url);
  }
}

function uniqueSlug(base, used) {
  let slug = slugify(base);
  let candidate = slug;
  let index = 2;
  while (used.has(candidate)) {
    candidate = `${slug}-${index}`;
    index += 1;
  }
  used.add(candidate);
  return candidate;
}

function humanizeMediaName(value = '') {
  return stripOrderPrefix(value)
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'Media';
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

function kindForExtension(ext = '') {
  if (IMAGE_EXTS.has(ext)) return 'image';
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (AUDIO_EXTS.has(ext)) return 'audio';
  return 'file';
}

function indexMedia() {
  const all = walk(MEDIA_DIR)
    .filter((file) => MEDIA_EXTS.has(path.extname(file).toLowerCase()))
    .map((abs) => {
      const relMedia = toPosix(path.relative(MEDIA_DIR, abs));
      const rel = `media/${relMedia}`;
      const base = path.posix.basename(relMedia);
      const ext = path.posix.extname(base).toLowerCase();
      const stem = base.slice(0, base.length - ext.length);
      return {
        abs,
        rel,
        relMedia,
        base,
        stem,
        ext,
        kind: kindForExtension(ext)
      };
    });

  const global = new Map();
  const byRel = new Map();
  const folders = new Map();

  for (const file of all) {
    byRel.set(file.rel.toLowerCase(), file);
    byRel.set(file.relMedia.toLowerCase(), file);
    byRel.set(file.base.toLowerCase(), file);

    addToMap(global, file.base, file);
    addToMap(global, file.stem, file);
    addToMap(global, normalizeKey(file.stem), file);
    addToMap(global, file.relMedia, file);

    let dir = path.posix.dirname(file.relMedia);
    const seen = new Set();
    while (dir && dir !== '.' && dir !== '/') {
      const folderName = path.posix.basename(dir);
      const keys = [normalizeKey(folderName), normalizeKey(stripOrderPrefix(folderName))].filter(Boolean);
      for (const key of keys) {
        if (seen.has(key)) continue;
        seen.add(key);
        if (!folders.has(key)) folders.set(key, []);
        const list = folders.get(key);
        if (!list.some((item) => item.rel === file.rel)) list.push(file);
      }
      dir = path.posix.dirname(dir);
    }
  }

  return { all, global, byRel, folders };
}

function buildLocalMediaMap(files) {
  const map = new Map();
  for (const file of files) {
    addToMap(map, file.base, file);
    addToMap(map, file.stem, file);
    addToMap(map, normalizeKey(file.stem), file);
    addToMap(map, file.relMedia, file);
  }
  return map;
}

function resolveMedia(article, key, mediaIndex) {
  const clean = String(key || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
  if (!clean) return null;

  const lower = clean.toLowerCase();
  const withoutMediaPrefix = lower.startsWith('media/') ? lower.slice(6) : lower;

  for (const candidate of [lower, withoutMediaPrefix]) {
    if (mediaIndex.byRel.has(candidate)) return mediaIndex.byRel.get(candidate);
  }

  const base = path.posix.basename(withoutMediaPrefix);
  const ext = path.posix.extname(base).toLowerCase();
  const stem = ext ? base.slice(0, base.length - ext.length) : base;
  const candidates = [
    withoutMediaPrefix,
    base,
    stem,
    normalizeKey(stem),
    normalizeKey(withoutMediaPrefix)
  ].filter(Boolean);

  for (const candidate of candidates) {
    const local = article.localMedia.get(candidate);
    if (local && local.length) return local[0];
  }

  for (const candidate of candidates) {
    const matches = mediaIndex.global.get(candidate);
    if (matches && matches.length) {
      if (matches.length > 1) {
        warn(
          `Ambiguous media "${key}" in ${article.sourceName}; using ${matches[0].rel}. ` +
          `Place it in media/${article.sourceBase}/ to make it unambiguous.`
        );
      }
      return matches[0];
    }
  }

  return null;
}

function mediaUrl(rel) {
  return `../${encodeRel(rel)}`;
}

function imageSize(file) {
  try {
    return imageSizeFile(file);
  } catch {
    return null;
  }
}

function imageSizeFile(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.png') {
      const buffer = Buffer.alloc(24);
      const fd = fs.openSync(file, 'r');
      fs.readSync(fd, buffer, 0, 24, 0);
      fs.closeSync(fd);
      if (buffer.toString('ascii', 1, 4) !== 'PNG') return null;
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }

    if (ext === '.gif') {
      const buffer = Buffer.alloc(10);
      const fd = fs.openSync(file, 'r');
      fs.readSync(fd, buffer, 0, 10, 0);
      fs.closeSync(fd);
      if (buffer.toString('ascii', 0, 3) !== 'GIF') return null;
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }

    if (ext === '.webp') {
      const buffer = Buffer.alloc(64);
      const fd = fs.openSync(file, 'r');
      fs.readSync(fd, buffer, 0, 64, 0);
      fs.closeSync(fd);
      if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
        return null;
      }
      const chunk = buffer.toString('ascii', 12, 16);
      if (chunk === 'VP8X') {
        const width = 1 + buffer.readUIntLE(24, 3);
        const height = 1 + buffer.readUIntLE(27, 3);
        return { width, height };
      }
      if (chunk === 'VP8 ') {
        const width = buffer.readUInt16LE(26) & 0x3fff;
        const height = buffer.readUInt16LE(28) & 0x3fff;
        return { width, height };
      }
      if (chunk === 'VP8L') {
        const bits = buffer.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        return { width, height };
      }
      return null;
    }

    if (ext === '.jpg' || ext === '.jpeg') {
      const max = Math.min(fs.statSync(file).size, 1024 * 1024);
      const buffer = Buffer.alloc(max);
      const fd = fs.openSync(file, 'r');
      fs.readSync(fd, buffer, 0, max, 0);
      fs.closeSync(fd);
      if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
          offset += 2;
          continue;
        }
        const length = buffer.readUInt16BE(offset + 2);
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7)
          };
        }
        offset += 2 + length;
      }
    }
  return null;
}

/* ------------------------------------------------------------------ */
/* Markdown / media markup                                             */
/* ------------------------------------------------------------------ */

function resolveImageSrc(raw, ctx) {
  const url = String(raw || '').trim();
  if (!url) return '';
  if (/^(https?:|data:)/i.test(url)) return url;
  if (url.startsWith('//')) return url;
  if (url.startsWith('#')) return url;

  const clean = url.replace(/^\.\//, '');
  if (clean.startsWith('media/')) return `../${encodeRel(clean)}`;
  if (clean.startsWith('../media/')) return encodeRel(clean);
  if (clean.startsWith('/')) return `..${encodeRel(clean)}`;

  const media = resolveMedia(ctx.article, clean, ctx.mediaIndex);
  if (media) return mediaUrl(media.rel);
  return '';
}

function resolveHref(raw, ctx) {
  const url = String(raw || '').trim();
  if (!url) return '#';
  if (/^(https?:|mailto:|tel:|#)/i.test(url)) return url;
  if (url.startsWith('//')) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return '#';
  if (url.startsWith('/')) return `..${encodeRel(url)}`;
  if (url.startsWith('../')) return encodeRel(url);
  if (url.startsWith('media/')) return `../${encodeRel(url)}`;

  const articleMatch = url.match(/^([^#?]+)\.(?:md|markdown|txt)(#.*)?$/i);
  if (articleMatch) {
    const target = ctx.linkMap.get(normalizeKey(path.posix.basename(articleMatch[1])));
    if (target) return `${target.slug}${articleMatch[2] || ''}`;
  }

  return encodeRel(url.replace(/^\.\//, ''));
}

function unescapeHtml(value = '') {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function containsMath(source = '') {
  return /\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/.test(String(source));
}

function mathMarkup(tex, display = false) {
  const clean = String(tex).trim();
  if (!clean) return '';
  const tag = display ? 'div' : 'span';
  const className = display ? 'math math--display' : 'math math--inline';
  return `<${tag} class="${className}">${escapeHtml(clean)}</${tag}>`;
}

function renderInline(text, ctx) {
  const tokens = [];
  const stash = (html) => {
    const index = tokens.push(html) - 1;
    return `\u0000${index}\u0000`;
  };

  let output = escapeHtml(String(text));

  output = output.replace(/`([^`\n]+)`/g, (match, code) => stash(`<code>${code}</code>`));

  output = output.replace(/\\\((.+?)\\\)/g, (match, tex) => stash(mathMarkup(unescapeHtml(tex), false)));
  output = output.replace(
    /(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)/g,
    (match, tex) => stash(mathMarkup(unescapeHtml(tex), false))
  );
  output = output.replace(
    /\$\$([^$\n]+?)\$\$/g,
    (match, tex) => stash(mathMarkup(unescapeHtml(tex), false))
  );
  output = output.replace(
    /\\\[([\s\S]*?)\\\]/g,
    (match, tex) => stash(mathMarkup(unescapeHtml(tex), false))
  );

  output = output.replace(
    /!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+&quot;[^&]*&quot;)?\s*\)/g,
    (match, alt, src) => {
      const resolved = resolveImageSrc(src, ctx);
      if (!resolved) return escapeHtml(alt);
      return stash(
        `<img class="inline-image" src="${resolved}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`
      );
    }
  );

  output = output.replace(
    /\[([^\]]+)\]\(\s*([^\s)]+)(?:\s+&quot;[^&]*&quot;)?\s*\)/g,
    (match, label, href) => {
      const resolved = resolveHref(href, ctx);
      const external = /^https?:/i.test(resolved);
      return stash(
        `<a href="${resolved}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${renderInline(label, ctx)}</a>`
      );
    }
  );

  output = output.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  output = output.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
  output = output.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
  output = output.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  output = output.replace(/(^|[^\w_])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');

  return output.replace(/\u0000(\d+)\u0000/g, (match, index) => tokens[Number(index)] || '');
}

function mediaAlt(caption, media) {
  if (caption) return stripInline(caption);
  if (media && media.stem) return humanizeMediaName(media.stem);
  return 'Media';
}

function figureCaption(caption, ctx) {
  return caption ? `<figcaption>${renderInline(caption, ctx)}</figcaption>` : '';
}

function renderImageFigure({ src, alt, file, caption, kind = 'photo', ctx }) {
  const size = file ? imageSize(file) : null;
  const dimensions = size ? ` width="${size.width}" height="${size.height}"` : '';
  const className = kind === 'gif' ? 'media--gif' : 'media--photo';
  ctx.mediaCount += 1;
  ctx.mediaKinds.add('image');
  return `<figure class="media ${className}"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${dimensions} loading="lazy" decoding="async">${figureCaption(caption, ctx)}</figure>`;
}

function renderVideoFigure({ src, caption, ctx }) {
  ctx.mediaCount += 1;
  ctx.mediaKinds.add('video');
  const type = src.includes('.webm') ? 'video/webm' : src.includes('.ogv') ? 'video/ogg' : 'video/mp4';
  return `<figure class="media media--video"><video controls playsinline preload="metadata"><source src="${escapeHtml(src)}" type="${type}"></video>${figureCaption(caption, ctx)}</figure>`;
}

function renderAudioFigure({ src, caption, ctx }) {
  ctx.mediaCount += 1;
  ctx.mediaKinds.add('audio');
  return `<figure class="media media--audio"><audio controls preload="metadata" src="${escapeHtml(src)}"></audio>${figureCaption(caption, ctx)}</figure>`;
}

function renderLinkCard(target, label, ctx, { forceExternal = false } = {}) {
  const external = forceExternal || /^https?:/i.test(target);
  const href = external ? safeUrl(target) : resolveHref(target, ctx);
  if (!href) {
    warn(`Could not render link "${target}" in ${ctx.article.sourceName}`);
    return '';
  }
  const kicker = external ? domainOf(target) : 'FILE';
  const title = label ? renderInline(label, ctx) : escapeHtml(defaultLinkTitle(target));
  return `<a class="link-card" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="link-card__text"><span class="link-card__kicker">${escapeHtml(kicker)}</span><span class="link-card__title">${title}</span></span>${arrowSvg('link-card__arrow')}</a>`;
}

function youtubeEmbed(url) {
  const match = String(url).match(
    /(?:youtube\.com\/(?:watch\?[^#]*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : '';
}

function vimeoEmbed(url) {
  const match = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  return match ? `https://player.vimeo.com/video/${match[1]}` : '';
}

function renderEmbed(target, caption, ctx) {
  const raw = String(target || '').trim();
  if (!raw) return '';

  if (!/^https?:/i.test(raw)) {
    const media = resolveMedia(ctx.article, raw, ctx.mediaIndex);
    if (media) {
      if (media.kind === 'video') return renderVideoFigure({ src: mediaUrl(media.rel), caption, ctx });
      if (media.kind === 'audio') return renderAudioFigure({ src: mediaUrl(media.rel), caption, ctx });
      if (media.kind === 'image') {
        return renderImageFigure({
          src: mediaUrl(media.rel),
          alt: mediaAlt(caption, media),
          file: media.abs,
          caption,
          kind: media.ext === '.gif' ? 'gif' : 'photo',
          ctx
        });
      }
    }
    return renderLinkCard(raw, caption, ctx);
  }

  const src = youtubeEmbed(raw) || vimeoEmbed(raw) || safeUrl(raw);
  if (!src) {
    warn(`Could not embed "${raw}" in ${ctx.article.sourceName}`);
    return '';
  }
  const title = caption ? stripInline(caption) : 'Embedded media';
  ctx.mediaCount += 1;
  ctx.mediaKinds.add('embed');
  return `<figure class="media media--embed"><div class="embed-frame"><iframe src="${escapeHtml(src)}" title="${escapeHtml(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>${figureCaption(caption, ctx)}</figure>`;
}

function renderPlaceholder(type, key, caption, ctx) {
  const kind = String(type || '').toLowerCase();
  const target = String(key || '').trim();
  const captionText = caption ? caption.trim() : '';
  const isExternal = /^https?:/i.test(target);

  if (kind === 'link') {
    if (!isExternal) {
      const linkedMedia = resolveMedia(ctx.article, target, ctx.mediaIndex);
      if (linkedMedia) {
        return renderLinkCard(
          mediaUrl(linkedMedia.rel),
          captionText || linkedMedia.base,
          ctx
        );
      }
      if (!target.includes('/') && !target.includes('.') && !target.startsWith('#')) {
        warn(`Missing media "${target}" for ${ctx.article.sourceName}`);
        return '';
      }
    }
    return renderLinkCard(target, captionText, ctx, { forceExternal: isExternal });
  }

  if (kind === 'embed' || kind === 'youtube' || kind === 'vimeo') {
    return renderEmbed(target, captionText, ctx);
  }

  if (isExternal) {
    const src = safeUrl(target);
    if (!src) {
      warn(`Blocked unsafe URL "${target}" in ${ctx.article.sourceName}`);
      return '';
    }
    if (kind === 'video') return renderVideoFigure({ src, caption: captionText, ctx });
    if (kind === 'audio') return renderAudioFigure({ src, caption: captionText, ctx });
    return renderImageFigure({
      src,
      alt: mediaAlt(captionText, null),
      file: null,
      caption: captionText,
      kind: kind === 'gif' ? 'gif' : 'photo',
      ctx
    });
  }

  const media = resolveMedia(ctx.article, target, ctx.mediaIndex);
  if (!media) {
    warn(`Missing media "${target}" for ${ctx.article.sourceName}`);
    return '';
  }

  const src = mediaUrl(media.rel);
  if (media.kind === 'video') {
    return renderVideoFigure({ src, caption: captionText, ctx });
  }
  if (media.kind === 'audio') {
    return renderAudioFigure({ src, caption: captionText, ctx });
  }
  if (media.ext === '.pdf') {
    return renderLinkCard(src, captionText || media.base, ctx);
  }
  return renderImageFigure({
    src,
    alt: mediaAlt(captionText, media),
    file: media.abs,
    caption: captionText,
    kind: kind === 'gif' || media.ext === '.gif' ? 'gif' : 'photo',
    ctx
  });
}

const PLACEHOLDER_LINE_RE = /^\{add\s+(photo|image|gif|video|audio|link|embed|youtube|vimeo)\s+([^{}|]+?)(?:\s*\|\s*([^{}]+?))?\s*\}$/i;
const BARE_LINK_LINE_RE = /^\{(https?:\/\/[^{}|\s]+)(?:\s*\|\s*([^{}]+?))?\s*\}$/i;

function headingAnchorId(text, used) {
  const base = slugify(stripInline(text));
  let id = base;
  let index = 2;
  while (used.has(id)) {
    id = `${base}-${index}`;
    index += 1;
  }
  used.add(id);
  return id;
}

const SMALL_HEADING_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'of', 'on',
  'or', 'the', 'to', 'vs', 'via', 'with', '&'
]);

function looksLikePlainHeading(lines, index) {
  let hasEarlierContent = false;
  for (let j = 0; j < index; j += 1) {
    if (lines[j].trim()) {
      hasEarlierContent = true;
      break;
    }
  }
  if (!hasEarlierContent) return false;

  const line = lines[index].trim();
  if (!line || line.length > 64) return false;
  if (/[<>{}[\]()]/.test(line)) return false;
  if (/[.,;:]$/.test(line)) return false;
  if (index + 1 < lines.length && lines[index + 1].trim() !== '') return false;

  const words = line.split(/\s+/);
  if (words.length < 2 || words.length > 8) return false;

  let meaningful = 0;
  for (const word of words) {
    const clean = word.replace(/[?!]+$/, '');
    if (!clean) return false;
    if (SMALL_HEADING_WORDS.has(clean.toLowerCase())) continue;
    if (!/^[A-Z]/.test(clean) && !/^[A-Z0-9]{2,}$/.test(clean)) return false;
    meaningful += 1;
  }
  return meaningful > 0;
}

function renderMarkdown(source, ctx) {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  const headingIds = new Set();
  let i = 0;

  const startsBlock = (line) =>
    /^\s*(```+|~~~+)/.test(line) ||
    /^\s*\$\$/.test(line) ||
    /^\s*\\\[/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    PLACEHOLDER_LINE_RE.test(line.trim()) ||
    BARE_LINK_LINE_RE.test(line.trim()) ||
    /^!\[[^\]]*\]\(\s*[^\s)]+(?:\s+"[^"]*")?\s*\)\s*$/.test(line.trim()) ||
    /^\s{0,3}>/.test(line) ||
    /^\s{0,3}([-*+•·]|\d+[.)])\s+/.test(line) ||
    /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      i += 1;
      continue;
    }

    if (/^\s*\$\$/.test(line)) {
      const openAt = line.indexOf('$$');
      const afterOpen = line.slice(openAt + 2);
      const sameLineClose = afterOpen.indexOf('$$');

      if (sameLineClose !== -1) {
        const tex = afterOpen.slice(0, sameLineClose);
        if (tex.trim()) {
          blocks.push(mathMarkup(tex, true));
          i += 1;
          continue;
        }
      } else {
        const parts = [afterOpen];
        let cursor = i + 1;
        let closed = false;
        while (cursor < lines.length) {
          const closeAt = lines[cursor].indexOf('$$');
          if (closeAt !== -1) {
            parts.push(lines[cursor].slice(0, closeAt));
            i = cursor + 1;
            closed = true;
            break;
          }
          parts.push(lines[cursor]);
          cursor += 1;
        }
        if (closed) {
          const tex = parts.join('\n');
          if (tex.trim()) {
            blocks.push(mathMarkup(tex, true));
            continue;
          }
        }
      }
    }

    if (/^\s*\\\[/.test(line)) {
      const openAt = line.indexOf('\\[');
      const afterOpen = line.slice(openAt + 2);
      const sameLineClose = afterOpen.indexOf('\\]');

      if (sameLineClose !== -1) {
        const tex = afterOpen.slice(0, sameLineClose);
        if (tex.trim()) {
          blocks.push(mathMarkup(tex, true));
          i += 1;
          continue;
        }
      } else {
        const parts = [afterOpen];
        let cursor = i + 1;
        let closed = false;
        while (cursor < lines.length) {
          const closeAt = lines[cursor].indexOf('\\]');
          if (closeAt !== -1) {
            parts.push(lines[cursor].slice(0, closeAt));
            i = cursor + 1;
            closed = true;
            break;
          }
          parts.push(lines[cursor]);
          cursor += 1;
        }
        if (closed) {
          const tex = parts.join('\n');
          if (tex.trim()) {
            blocks.push(mathMarkup(tex, true));
            continue;
          }
        }
      }
    }

    const fence = line.match(/^\s*(```+|~~~+)\s*([\w-]*)\s*$/);
    if (fence) {
      const marker = fence[1][0];
      const minimum = fence[1].length;
      const language = fence[2];
      const buffer = [];
      i += 1;
      const closing = new RegExp(`^\\s*${marker}{${minimum},}\\s*$`);
      while (i < lines.length && !closing.test(lines[i])) {
        buffer.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const languageClass = language ? ` class="language-${escapeHtml(language)}"` : '';
      blocks.push(`<pre><code${languageClass}>${escapeHtml(buffer.join('\n'))}</code></pre>`);
      continue;
    }

    const bareLink = line.trim().match(BARE_LINK_LINE_RE);
    if (bareLink) {
      const html = renderLinkCard(bareLink[1], bareLink[2], ctx, { forceExternal: true });
      if (html) blocks.push(html);
      i += 1;
      continue;
    }

    const placeholder = line.trim().match(PLACEHOLDER_LINE_RE);
    if (placeholder) {
      const html = renderPlaceholder(placeholder[1], placeholder[2], placeholder[3], ctx);
      if (html) blocks.push(html);
      i += 1;
      continue;
    }

    const standaloneImage = line.trim().match(/^!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)$/);
    if (standaloneImage) {
      const src = resolveImageSrc(standaloneImage[2], ctx);
      if (src) {
        blocks.push(
          renderImageFigure({
            src,
            alt: standaloneImage[1] || 'Image',
            file: null,
            caption: standaloneImage[3] || '',
            ctx
          })
        );
      } else {
        blocks.push(`<p>${renderInline(line, ctx)}</p>`);
      }
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = Math.min(6, Math.max(2, heading[1].length));
      const id = headingAnchorId(heading[2], headingIds);
      blocks.push(
        `<h${level} id="${id}">${renderInline(heading[2], ctx)}<a class="heading-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></h${level}>`
      );
      i += 1;
      continue;
    }

    if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      blocks.push('<hr>');
      i += 1;
      continue;
    }

    if (/^\s{0,3}>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s{0,3}>/.test(lines[i])) {
        quote.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
        i += 1;
        while (
          i + 1 < lines.length &&
          /^\s*$/.test(lines[i]) &&
          /^\s{0,3}>/.test(lines[i + 1])
        ) {
          quote.push('');
          i += 1;
        }
      }
      const paragraphs = quote
        .join('\n')
        .split(/\n{2,}/)
        .map((part) => part.replace(/\n/g, ' ').trim())
        .filter(Boolean)
        .map((part) => `<p>${renderInline(part, ctx)}</p>`)
        .join('');
      blocks.push(`<blockquote>${paragraphs}</blockquote>`);
      continue;
    }

    if (/^\s{0,3}([-*+•·]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s{0,3}\d+[.)]\s+/.test(line);
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length) {
        if (/^\s*$/.test(lines[i])) {
          let next = i;
          while (next < lines.length && /^\s*$/.test(lines[next])) next += 1;
          if (
            next < lines.length &&
            /^\s{0,3}([-*+•·]|\d+[.)])\s+/.test(lines[next])
          ) {
            i = next;
            continue;
          }
          break;
        }

        const item = lines[i].match(/^\s{0,3}([-*+•·]|\d+[.)])\s+(.*)$/);
        if (!item) {
          if (/^\s{2,}\S/.test(lines[i]) && items.length) {
            items[items.length - 1] += ` ${lines[i].trim()}`;
            i += 1;
            continue;
          }
          break;
        }
        items.push(item[2].trim());
        i += 1;
      }
      blocks.push(`<${tag}>${items.map((item) => `<li>${renderInline(item, ctx)}</li>`).join('')}</${tag}>`);
      continue;
    }

    if (looksLikePlainHeading(lines, i)) {
      const id = headingAnchorId(line, headingIds);
      blocks.push(
        `<h2 id="${id}">${renderInline(line, ctx)}<a class="heading-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></h2>`
      );
      i += 1;
      continue;
    }

    const paragraph = [];
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !startsBlock(lines[i])) {
      paragraph.push(lines[i].trim());
      i += 1;
    }

    if (paragraph.length) {
      blocks.push(`<p>${renderInline(paragraph.join(' '), ctx)}</p>`);
    } else {
      // Safety net: never allow an unhandled line to stall the parser.
      blocks.push(`<p>${renderInline(lines[i].trim(), ctx)}</p>`);
      i += 1;
    }
  }

  return blocks.join('\n');
}

/* ------------------------------------------------------------------ */
/* Site templates                                                      */
/* ------------------------------------------------------------------ */

function arrowSvg(className = '') {
  return `<svg class="arrow-icon${className ? ` ${className}` : ''}" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3.2 10.8 10.8 3.2M4.7 3.2h6.1v6.1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="square"/></svg>`;
}

function arrowBackSvg(className = '') {
  return `<svg class="arrow-icon${className ? ` ${className}` : ''}" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M10.8 10.8 3.2 3.2M9.3 3.2H3.2v6.1" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="square"/></svg>`;
}

function wordmarkHtml(title) {
  const words = String(title).trim().split(/\s+/);
  if (words.length < 2) return escapeHtml(title);
  const last = words.pop();
  return `${escapeHtml(words.join(' '))} <em>${escapeHtml(last)}</em>`;
}

function mediaLabel(count, kinds) {
  if (!count) return '';
  if (kinds.size === 1) {
    if (kinds.has('image')) return `${count} image${count === 1 ? '' : 's'}`;
    if (kinds.has('video')) return `${count} video${count === 1 ? '' : 's'}`;
    if (kinds.has('audio')) return `${count} audio`;
    if (kinds.has('embed')) return `${count} embed${count === 1 ? '' : 's'}`;
  }
  return `${count} media`;
}

function pickShareImage(article) {
  const candidates = Array.from(article.localMedia.values()).flat();
  const rank = (file) => {
    const kind = kindForExtension(file.ext);
    const order = kind === 'image' && file.ext !== '.gif' ? 0 : kind === 'image' ? 1 : 2;
    return [order, file.rel];
  };
  candidates.sort((a, b) => {
    const [ra, na] = rank(a);
    const [rb, nb] = rank(b);
    return ra - rb || String(na || '').localeCompare(String(nb || ''));
  });
  for (const file of candidates) {
    const size = imageSize(file.abs);
    if (!size || size.width < 300 || size.height < 157) continue;
    return { rel: file.rel, kind: kindForExtension(file.ext), width: size.width, height: size.height };
  }
  return null;
}

function cardUrl(site, slug) {
  if (!site.url) return '';
  const base = String(site.url).replace(/\/$/, '');
  const png = path.join(SITE_DIR, 'cards', `${slug}.png`);
  return fs.existsSync(png) ? `${base}/cards/${slug}.png` : '';
}

// Vector fallback: fine for browsers and link unfurlers that read SVG,
// but X ignores these, so they sit behind the article's own photo.
function svgCardUrl(site, slug) {
  return site.url ? `${String(site.url).replace(/\/$/, '')}/cards/${slug}.svg` : '';
}

function shareImageUrl(site, article) {
  if (!site.url || !article.shareImage) return '';
  const escaped = article.shareImage.rel.split('/').map(encodeURIComponent).join('/');
  return `${String(site.url).replace(/\/$/, '')}/${escaped}`;
}

function layout({
  site,
  title,
  description,
  prefix = '',
  bodyClass = '',
  navLabel = 'Index',
  navHref = `${prefix}index.html`,
  progress = false,
  content,
  canonical = '',
  jsonLd = '',
  published = '',
  math = false,
  image = '',
  mainImage = '',
  mainImageKind = ''
}) {
  const fullTitle = title === site.title ? site.title : `${title} — ${site.title}`;
  const canonicalTag = canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : '';
  // Crawlers (X, Slack, iMessage) refuse relative or ambiguous image URLs, so
  // every link tag carries a full absolute address.
  const ogUrl = canonical ? `<meta property="og:url" content="${escapeHtml(canonical)}">` : '';
  const ogImage = image
    ? `<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:image:type" content="${image.endsWith('.svg') ? 'image/svg+xml' : image.endsWith('.webp') ? 'image/webp' : 'image/png'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`
    : '';
  // Cards rendered by the build are 1200x630; media images keep the square card.
  const largeCard = Boolean(image) && (mainImageKind === 'photo' || image.includes('/cards/'));
  const cardType = largeCard ? 'summary_large_image' : 'summary';
  const imageAlt = largeCard ? title : '';
  const schema = jsonLd
    ? `<script type="application/ld+json">${jsonLd.replace(/</g, '\\u003c')}</script>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#EDE8D0">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${site.author ? `<meta name="author" content="${escapeHtml(site.author)}">` : ''}
  <meta property="og:type" content="${progress ? 'article' : 'website'}">
  <meta property="og:site_name" content="${escapeHtml(site.title)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  ${ogUrl}
  ${published ? `<meta property="article:published_time" content="${escapeHtml(published)}">` : ''}
  <meta name="twitter:card" content="${cardType}">
${ogImage}
${image ? '<meta name="twitter:image" content="' + escapeHtml(image) + '">' : ''}
${imageAlt ? '<meta name="twitter:image:alt" content="' + escapeHtml(imageAlt) + '">' : ''}
${imageAlt ? '<meta property="og:image:alt" content="' + escapeHtml(imageAlt) + '">' : ''}
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  ${canonicalTag}
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${prefix}assets/fonts/bookerly-regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${prefix}assets/fonts/bookerly-display-regular.woff2" as="font" type="font/woff2" crossorigin>
  ${math ? `<link rel="stylesheet" href="${prefix}assets/vendor/katex/katex.min.css">` : ''}
  <link rel="stylesheet" href="${prefix}assets/styles.css">
  ${math ? `<script defer src="${prefix}assets/vendor/katex/katex.min.js"></script>` : ''}
  ${schema}
</head>
<body class="${bodyClass}">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" data-header>
    <div class="site-header__inner">
      <a class="wordmark" href="${prefix}index.html" aria-label="${escapeHtml(site.title)} — home">${wordmarkHtml(site.title)}</a>
      <nav class="site-nav" aria-label="Primary">
        <a class="nav-link" href="${navHref}">${escapeHtml(navLabel)}</a>
      </nav>
    </div>
    ${progress ? '<div class="progress" data-progress aria-hidden="true"></div>' : ''}
  </header>
  ${content}
  <footer class="site-footer">
    <div class="site-footer__inner shell">
      <span class="site-footer__mark">${wordmarkHtml(site.title)}</span>
      <span class="site-footer__note">${escapeHtml(site.footer)} <span aria-hidden="true">·</span> ${new Date().getFullYear()}</span>
    </div>
  </footer>
  <script src="${prefix}assets/site.js" defer></script>
</body>
</html>`;
}

function indexPage(site, articles) {
  const count = articles.length;
  const newestYear = count
    ? Math.max(...articles.map((article) => (article.date ? article.date.getFullYear() : 0)))
    : new Date().getFullYear();
  const archiveMeta = count === 1 ? '1 file' : `${count} files`;
  const hasPinnedOrder = articles.some((article) => typeof article.order === 'number');
  const sortLabel = hasPinnedOrder ? 'Selected order' : 'Newest first';
  const sortMode = hasPinnedOrder ? 'selected' : 'newest';

  const searchUi = count
    ? `<div class="search" role="search">
    <label class="sr-only" for="archive-search">Search the archive</label>
    <svg class="search__icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><circle cx="7.4" cy="7.4" r="4.7" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="m10.9 10.9 4 4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square"/></svg>
    <input class="search__input" id="archive-search" type="search" placeholder="Search the archive" autocomplete="off" spellcheck="false" data-search-input>
    <kbd class="search__hint" aria-hidden="true">/</kbd>
    <button class="search__clear" type="button" aria-label="Clear search" data-search-clear hidden>×</button>
  </div>
  <p class="search__status" data-search-status aria-live="polite"></p>`
    : '';

  const searchEmpty = count
    ? `<div class="empty-state search-empty" data-search-empty hidden><p>No files match that search.</p><p>Try another word or phrase.</p></div>`
    : '';

  const items = articles
    .map((article, index) => {
      const number = padNumber(index + 1);
      const meta = [
        article.dateText ? `<span>${escapeHtml(article.dateText)}</span>` : '',
        `<span>${article.readTime} min read</span>`,
        article.mediaCount ? `<span>${escapeHtml(mediaLabel(article.mediaCount, article.mediaKinds))}</span>` : ''
      ].filter(Boolean).join('');
      const excerpt = article.excerpt
        ? `<span class="article-item__excerpt">${escapeHtml(article.excerpt)}</span>`
        : '';

      return `<li class="article-item" data-article-item data-slug="${article.slug}">
  <a class="article-link" href="articles/${article.slug}">
    <span class="article-item__num" aria-hidden="true">${number}</span>
    <span class="article-item__content">
      <span class="article-item__title">${escapeHtml(article.title)}</span>
      ${excerpt}
      <span class="article-item__meta">${meta}</span>
    </span>
    <span class="article-item__arrow" aria-hidden="true">${arrowSvg()}</span>
  </a>
</li>`;
    })
    .join('\n');

  const emptyState = count
    ? ''
    : `<div class="empty-state"><p>No files yet.</p><p>Add a markdown file to <code>txt/</code> and rebuild.</p></div>`;

  const content = `<main id="main">
  <section class="hero shell" aria-labelledby="site-title">
    <p class="eyebrow">A plain-text archive</p>
    <h1 class="hero__title" id="site-title">${wordmarkHtml(site.title)}</h1>
    <div class="hero__bottom">
      <p class="hero__tagline">${escapeHtml(site.tagline)}</p>
      <p class="hero__count"><span>${archiveMeta}</span><span>${newestYear || new Date().getFullYear()}</span></p>
    </div>
  </section>
  <section class="archive shell" id="archive" aria-labelledby="archive-title">
    ${searchUi}
    <div class="archive__head">
      <h2 id="archive-title">The archive</h2>
      <button class="sort-toggle" type="button" data-sort-toggle data-sort-mode="${sortMode}" data-reversed="false" title="Reverse the archive order">
        <span data-sort-label>${sortLabel}</span>
        <svg class="sort-toggle__icon" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="square"/></svg>
      </button>
    </div>
    <ol class="article-list" data-article-list>
      ${items}
    </ol>
    ${emptyState}
    ${searchEmpty}
  </section>
</main>`;

  const canonical = site.url ? `${String(site.url).replace(/\/$/, '')}/` : '';
  return layout({
    site,
    title: site.title,
    description: site.description,
    content,
    canonical,
    bodyClass: 'home-page',
  image: cardUrl(site, 'default'),
  mainImageKind: 'photo',
    navLabel: 'Archive',
    navHref: '#archive'
  });
}

function articlePage(site, article, next) {
  const meta = [
    `<span>${article.readTime} min read</span>`,
    article.mediaCount ? `<span>${mediaLabel(article.mediaCount, article.mediaKinds)}</span>` : '',
    ...article.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
  ].filter(Boolean).join('');

  const kickerParts = [`<span>No. ${article.number}</span>`];
  if (article.dateText && !article.hideDate) kickerParts.push(`<span>${escapeHtml(article.dateText)}</span>`);

  const nextBlock = next
    ? `<a class="next-file" href="${next.slug}">
        <span class="next-file__label">Next file</span>
        <span class="next-file__title">${escapeHtml(next.title)} ${arrowSvg('next-file__arrow')}</span>
      </a>`
    : `<a class="back-to-index" href="../index.html">Back to the archive ${arrowBackSvg()}</a>`;

  const content = `<main id="main">
  <article class="article" data-article>
    <header class="article-header shell-narrow">
      <div class="article-kicker">${kickerParts.join('')}</div>
      <h1 class="article-title">${escapeHtml(article.title)}</h1>
      ${article.subtitle ? `<p class="article-standfirst">${escapeHtml(article.subtitle)}</p>` : ''}
      <div class="article-meta">${meta}</div>
    </header>
    <div class="article-body prose" id="article-body">
${article.content}
    </div>
    <footer class="article-footer shell-narrow">
      <div class="end-mark" aria-hidden="true"><span></span><span></span><span></span></div>
      <nav class="article-nav" aria-label="Article navigation">
        ${nextBlock}
      </nav>
    </footer>
  </article>
</main>`;

  // Clean, extension-less URLs: GitHub Pages serves articles/x from
  // articles/x.html, and the articles/x/ folder catches stray trailing slashes.
  const pageUrl = site.url ? `${String(site.url).replace(/\/$/, '')}/articles/${article.slug}` : '';
  const canonical = pageUrl;
  const mediaImage = shareImageUrl(site, article);
  const cardImage = cardUrl(site, article.slug);
  const shareImage = cardImage || mediaImage || svgCardUrl(site, article.slug);
  const jsonLdImage = shareImage
    ? [
        {
          '@type': 'ImageObject',
      url: shareImage,
          ...(article.shareImage && article.shareImage.width ? { width: article.shareImage.width } : {}),
          ...(article.shareImage && article.shareImage.height ? { height: article.shareImage.height } : {})
        }
      ]
    : undefined;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    datePublished: article.dateIso,
    ...(site.author ? { author: { '@type': 'Person', name: site.author } } : {}),
    ...(canonical ? { mainEntityOfPage: canonical, url: canonical } : {}),
  ...(jsonLdImage ? { image: jsonLdImage } : {}),
    ...(site.title ? { isPartOf: { '@type': 'Blog', name: site.title } } : {})
  });

  return layout({
    site,
    title: article.title,
    description: article.description,
    prefix: '../',
    bodyClass: 'article-page',
    navLabel: 'Index',
    navHref: '../index.html',
    progress: true,
    content,
    canonical,
    jsonLd,
    published: article.dateIso,
    math: article.hasMath, 
  image: shareImage,
  mainImage: article.mainImage,
  mainImageKind: article.mainImageKind
  });
}

function redirectPage(target) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${escapeHtml(target)}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${escapeHtml(target)}">
</head>
<body>
<p><a href="${escapeHtml(target)}">Continue to this file</a></p>
</body>
</html>`;
}

function shareCardSvg(site, article) {
  const pad = 96;
  const width = 1200;
  const height = 630;
  const maxWidth = width - pad * 2;
  const wrap = (text, size, limit) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length * size * 0.56 > limit && current) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    return lines;
  };
  const titleSize = 74;
  const titleLines = wrap(article.title, titleSize, maxWidth).slice(0, 3);
  const textLines = wrap(article.description, 32, maxWidth).slice(0, 3);
  const titleY = height - pad - 150 - textLines.length * 46;
  const esc = (value) => escapeHtml(value).replace(/'/g, '&#39;');
  const title = titleLines
    .map((line, index) => `<text x="${pad}" y="${titleY + index * (titleSize + 10)}" font-family="Bookerly, Georgia, serif" font-size="${titleSize}" fill="#14110b">${esc(line)}</text>`)
    .join('');
  const text = textLines
    .map((line, index) => `<text x="${pad}" y="${height - pad - 20 - (textLines.length - 1 - index) * 46}" font-family="Bookerly, Georgia, serif" font-size="34" fill="#5c5445">${esc(line)}</text>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="#EDE8D0"/>
<rect x="${pad}" y="${pad}" width="64" height="4" fill="#14110b"/>
<text x="${pad}" y="${pad + 66}" font-family="Bookerly, Georgia, serif" font-size="24" fill="#5c5445">${esc(site.title)}${article.number ? ` · NO. ${esc(article.number)}` : ''}</text>
${title}
${text}
</svg>`;
}

function notFoundPage(site) {
  const content = `<main id="main">
  <section class="not-found shell-narrow">
    <p class="eyebrow">404</p>
    <h1 class="not-found__title">This file isn’t here.</h1>
    <p class="not-found__text">It may have moved, or it hasn’t been written yet.</p>
    <a class="text-link" href="index.html">Back to the archive ${arrowSvg()}</a>
  </section>
</main>`;

  return layout({
    site,
    title: 'Not found',
    description: 'This page could not be found.',
    navLabel: 'Index',
    navHref: 'index.html',
    bodyClass: 'not-found-page',
    content
  });
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

function getGitDate(file) {
  if (!fs.existsSync(path.join(ROOT, '.git'))) return null;
  try {
    const relative = toPosix(path.relative(ROOT, file));
    const output = execFileSync('git', ['-C', ROOT, 'log', '-1', '--format=%cs', '--', relative], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    return output || null;
  } catch {
    return null;
  }
}

  function ledeOrEcho(text, heading) {
  return makeExcerpt(text) === heading ? '' : undefined;
}

function extractTitle(body, fm, base) {
  const lines = String(body).split('\n');
  const first = lines.findIndex((line) => line.trim() !== '');

  if (first !== -1) {
    const heading = lines[first].match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const headingTitle = stripInline(heading[2]).replace(/[:：]+$/, '').trim();
      if (fm.title && normalizeKey(headingTitle) === normalizeKey(fm.title)) {
        lines.splice(first, 1);
        return { title: fm.title, body: lines.join('\n') };
      }
      if (!fm.title) {
        lines.splice(first, 1);
        const rest = lines.join('\n');
        return { title: headingTitle || titleFromFilename(base), body: rest, lede: ledeOrEcho(rest, headingTitle) };
      }
    }
  }

  return { title: fm.title || titleFromFilename(base), body: String(body) };
}

function build() {
  warnings.length = 0;

  const site = readJson(path.join(ROOT, 'site.config.json'), {
    title: 'nimble files',
    tagline: 'Essays, notes and fragments of truth.',
    description: 'A personal archive of essays, notes and fragments.',
    author: '',
    footer: 'Exploring truth.',
    url: ''
  });

  const mediaIndex = indexMedia();
  const articleFiles = walk(TXT_DIR).filter((file) => ARTICLE_EXTS.test(file));
  const usedSlugs = new Set();
  const articles = [];

  for (const file of articleFiles) {
    const sourceName = toPosix(path.relative(ROOT, file));
    const sourceBase = path.basename(file, path.extname(file));
    const raw = fs.readFileSync(file, 'utf8');
    const { fm, body: afterFrontmatter } = parseFrontmatter(raw);

    if (fm.draft) continue;

    const { title, body, lede } = extractTitle(afterFrontmatter, fm, sourceBase);

    // The first explicit {add …} placeholder names the image that leads the
    // article, which also becomes its social preview when it is a photo.
  const leadMatch = String(body).match(/\{add\s+(photo|image|gif|video|audio|link|embed|youtube|vimeo)\s+([^{}|]+)/i);
  const firstMedia = leadMatch && /^(photo|image|gif)$/i.test(leadMatch[1]) ? resolveMedia({ localMedia: new Map() }, leadMatch[2], mediaIndex) : null;
  const mainImage = firstMedia && firstMedia.rel ? firstMedia.rel : '';
  const mainImageKind = mainImage && /^photo$/i.test(leadMatch[1]) ? 'photo' : mainImage ? 'gif' : '';
    const slug = uniqueSlug(fm.slug || stripOrderPrefix(sourceBase), usedSlugs);

    const folderKeys = [
      sourceBase,
      stripOrderPrefix(sourceBase),
      title,
      slug,
      fm.media
    ]
      .filter(Boolean)
      .map(normalizeKey)
      .filter(Boolean);

    let localFiles = [];
    for (const key of folderKeys) {
      if (mediaIndex.folders.has(key)) {
        localFiles = mediaIndex.folders.get(key);
        break;
      }
    }

    const date = parseDate(fm.date) || parseDate(getGitDate(file)) || fs.statSync(file).mtime;
    const excerpt = lede !== undefined ? lede : makeExcerpt(body);
 const description = fm.description || excerpt || `A file from the ${site.title} archive.`;
    const tags = Array.isArray(fm.tags) ? fm.tags : [];

    articles.push({
      abs: file,
      sourceName,
      sourceBase,
      slug,
      title,
          subtitle: fm.subtitle || '',
      body,
      excerpt,
      description,
      date,
      dateText: fm.hideDate ? '' : formatDate(date),
      dateIso: fm.date || date.toISOString(),
      hideDate: Boolean(fm.hideDate),
      mainImage,
      mainImageKind,
      tags,
      order: fm.order,
      readTime: readingTime(body),
      hasMath: containsMath(body),
      localMedia: buildLocalMediaMap(localFiles),
      mediaCount: 0,
      mediaKinds: new Set(),
    shareImage: null,
      content: ''
    });
  }

  articles.sort((a, b) => {
    const aPinned = typeof a.order === 'number' ? a.order : Infinity;
    const bPinned = typeof b.order === 'number' ? b.order : Infinity;
    if (aPinned !== bPinned) return aPinned - bPinned;
    return b.date - a.date || a.title.localeCompare(b.title);
  });

  const linkMap = new Map();
  for (const article of articles) {
    linkMap.set(normalizeKey(article.sourceBase), article);
    linkMap.set(normalizeKey(stripOrderPrefix(article.sourceBase)), article);
  }

  articles.forEach((article, index) => {
    article.number = padNumber(index + 1);
    const ctx = {
      article,
      mediaIndex,
      linkMap,
      mediaCount: 0,
      mediaKinds: new Set()
    };
    article.content = renderMarkdown(article.body, ctx);
    article.mediaCount = ctx.mediaCount;
    article.mediaKinds = ctx.mediaKinds;
  article.shareImage = pickShareImage(article);
  });

  fs.rmSync(OUT_DIR, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
  fs.mkdirSync(path.join(OUT_DIR, 'articles'), { recursive: true });

  if (fs.existsSync(SITE_DIR)) {
    copyWithRetry(SITE_DIR, path.join(OUT_DIR, 'assets'));
  } else {
    warn('The site/ folder is missing; the generated pages will have no styles.');
  }

  if (fs.existsSync(MEDIA_DIR)) {
    copyWithRetry(MEDIA_DIR, path.join(OUT_DIR, 'media'));
  }

  const searchIndex = articles.map((article) => ({
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    text: searchableText(article.body),
    tags: article.tags
  }));

  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexPage(site, articles), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'search.json'), JSON.stringify(searchIndex), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, '404.html'), notFoundPage(site), 'utf8');

  articles.forEach((article, index) => {
    const next = articles[index + 1] || null;
    fs.writeFileSync(
      path.join(OUT_DIR, 'articles', `${article.slug}.html`),
      articlePage(site, article, next),
      'utf8'
    );

    // articles/<slug>/index.html redirects the .html form to the clean URL,
    // so both addresses keep working while links stay short.
    fs.mkdirSync(path.join(OUT_DIR, 'articles', article.slug), { recursive: true });
    fs.writeFileSync(
      path.join(OUT_DIR, 'articles', article.slug, 'index.html'),
      redirectPage(`../${article.slug}`),
      'utf8'
    );
    const mediaNote = article.mediaCount ? `, ${mediaLabel(article.mediaCount, article.mediaKinds)}` : '';
    console.log(`  ✓ ${article.sourceName} → articles/${article.slug}.html (${article.readTime} min${mediaNote})`);
  });

  console.log(`\n${site.title} — ${articles.length} file${articles.length === 1 ? '' : 's'} built.`);
  console.log(`  output: ${toPosix(path.relative(ROOT, OUT_DIR))}/`);

    if (site.url) {
    fs.mkdirSync(path.join(OUT_DIR, 'cards'), { recursive: true });
    for (const article of articles) {
      const png = path.join(SITE_DIR, 'cards', `${article.slug}.png`);
      if (fs.existsSync(png)) {
        fs.copyFileSync(png, path.join(OUT_DIR, 'cards', `${article.slug}.png`));
      } else if (!article.shareImage) {
        fs.writeFileSync(path.join(OUT_DIR, 'cards', `${article.slug}.svg`), shareCardSvg(site, article), 'utf8');
      }
    }
    const fallback = path.join(SITE_DIR, 'cards', 'default.png');
    if (fs.existsSync(fallback)) fs.copyFileSync(fallback, path.join(OUT_DIR, 'cards', 'default.png'));
  }

  if (warnings.length) {
    console.log('\nWarnings:');
    for (const warning of warnings) console.log(`  ! ${warning}`);
  }
}

if (require.main === module) {
  build();
}

module.exports = { build };
