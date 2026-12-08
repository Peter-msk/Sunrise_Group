'use strict';

// R41 refreshes visible versions from repository latest.json feeds and exposes
// verified production URLs for the three browser services.
require('./assemble-r40.cjs');

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public', 'index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'source', 'r41', 'program-updates.json'), 'utf8'));
let html = fs.readFileSync(output, 'utf8');

const fail = message => { throw new Error('R41: ' + message); };
const check = (condition, message) => { if (!condition) fail(message); };
const escapeHtml = value => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function replaceOne(source, from, to, label) {
  check(typeof from === 'string' && from.length > 0, 'empty marker: ' + label);
  check(source.split(from).length === 2, 'expected one ' + label + ' marker');
  return source.replace(from, () => to);
}

function replaceAllChecked(source, from, to, label) {
  const count = source.split(from).length - 1;
  check(count > 0, 'missing ' + label);
  return source.split(from).join(to);
}

function patchTemplate(route, mutate) {
  const marker = '<template data-route="' + route + '">';
  const start = html.indexOf(marker);
  check(start >= 0, 'missing route template ' + route);
  const closeStart = html.indexOf('</template>', start);
  check(closeStart >= 0, 'unterminated route template ' + route);
  const end = closeStart + '</template>'.length;
  const before = html.slice(start, end);
  const after = mutate(before);
  check(typeof after === 'string' && after.startsWith(marker) && after.endsWith('</template>'), 'invalid patched template ' + route);
  html = html.slice(0, start) + after + html.slice(end);
}

function patchCard(route, mutate) {
  const pattern = new RegExp('<a class="catalog-line[^"]*" href="#' + route + '">[\\s\\S]*?<\\/a>');
  const match = html.match(pattern);
  check(!!match, 'missing catalogue card ' + route);
  html = replaceOne(html, match[0], mutate(match[0]), 'catalogue card ' + route);
}

function setCardMeta(card, status, meta, label) {
  const match = card.match(/<div class="catalog-line-meta">[\s\S]*?<\/div>/);
  check(!!match, 'missing catalogue metadata ' + label);
  return replaceOne(card, match[0],
    '<div class="catalog-line-meta"><b>' + escapeHtml(status) + '</b><small>' + escapeHtml(meta) + '</small></div>',
    'catalogue metadata ' + label);
}

function statusBoxHtml(version, status) {
  return '<div class="status-box"><small>최신 버전</small><strong>' + escapeHtml(version) +
    '</strong><small>배포·검증 상태</small><strong>' + escapeHtml(status) + '</strong></div>';
}

function replaceStatusBox(template, version, status, label) {
  const pattern = /<div\b(?=[^>]*\bclass="[^"]*\bstatus-box\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
  const match = template.match(pattern);
  check(!!match, 'missing status box ' + label);
  return replaceOne(template, match[0], statusBoxHtml(version, status), 'status box ' + label);
}

function replaceProductNote(template, note, label) {
  const markup = '<div class="r28-product-note">' + escapeHtml(note) + '</div>';
  const pattern = /<div\b(?=[^>]*\bclass="[^"]*\br28-product-note\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
  const match = template.match(pattern);
  if (match) return replaceOne(template, match[0], markup, 'product note ' + label);
  const statusPattern = /<div\b(?=[^>]*\bclass="[^"]*\bstatus-box\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
  const status = template.match(statusPattern);
  check(!!status, 'missing note insertion point ' + label);
  return replaceOne(template, status[0], status[0] + markup, 'product note insertion ' + label);
}

for (const program of data.desktopPrograms) {
  patchTemplate(program.route, template => {
    let next = template;
    if (program.previousSiteVersion) {
      next = replaceAllChecked(next, program.previousSiteVersion, program.version, program.name + ' old detail version');
    }
    check(next.includes(program.version), 'latest version missing in detail ' + program.name);
    if (program.route === '/projects/finder') {
      next = next.replace(/최종 공개 버전/g, '최종 등록 버전');
    }
    next = replaceStatusBox(next, program.version, program.detailStatus, program.name);
    next = replaceProductNote(next, program.detailNote, program.name);
    return next;
  });

  patchCard(program.route, card => {
    let next = card;
    if (program.previousSiteVersion) {
      next = replaceAllChecked(next, program.previousSiteVersion, program.version, program.name + ' old card version');
    }
    return setCardMeta(next, program.version, program.badge, program.name);
  });
}

function externalLink(url, label) {
  check(/^https:\/\//.test(url), 'service URL must use HTTPS');
  return '<a class="r41-service-address" href="' + escapeHtml(url) +
    '" target="_blank" rel="noopener noreferrer">' + escapeHtml(label || url) + ' ↗</a>';
}

function quickSection(template, service) {
  const pattern = /<section\b(?=[^>]*\bid="specifications")[^>]*>[\s\S]*?<\/section>/;
  const match = template.match(pattern);
  check(!!match, 'missing service quick facts ' + service.name);
  const opening = match[0].match(/^<section\b[^>]*>/)[0];
  const rows = [
    ['이용 형태', '웹 서비스'],
    ['운영 버전', service.versionLabel],
    ['웹페이지 주소', externalLink(service.url)]
  ].map(row => '<div><span>' + escapeHtml(row[0]) + '</span><strong>' + row[1] + '</strong></div>').join('');
  return replaceOne(template, match[0], opening + rows + '</section>', 'service quick facts ' + service.name);
}

function serviceStatusBox(service) {
  return '<div class="status-box"><small>서비스 상태</small><strong>' + escapeHtml(service.status) +
    '</strong><small>웹페이지 주소</small><strong>' + externalLink(service.url) + '</strong></div>';
}

for (const service of data.webServices) {
  patchTemplate(service.route, template => {
    let next = quickSection(template, service);
    const boxPattern = /<div\b(?=[^>]*\bclass="[^"]*\bstatus-box\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
    const box = next.match(boxPattern);
    check(!!box, 'missing web service status box ' + service.name);
    next = replaceOne(next, box[0], serviceStatusBox(service), 'web service status box ' + service.name);
    next = replaceProductNote(next, service.sourceNote, service.name);

    if (!next.includes('href="' + service.url + '"')) {
      const helpLink = '<a class="detail-help" href="#/help">이용 안내 보기 →</a>';
      const serviceButton = '<a class="detail-help r41-service-address" href="' + escapeHtml(service.url) +
        '" target="_blank" rel="noopener noreferrer">웹 서비스 열기 →</a>';
      if (next.includes(helpLink)) next = replaceOne(next, helpLink, helpLink + serviceButton, 'web service button ' + service.name);
    }
    return next;
  });

  patchCard(service.route, card => setCardMeta(card, '웹 서비스', service.cardStatus, service.name));
}

const css = '<style id="sunrise-r41-service-address">.r41-service-address{overflow-wrap:anywhere;word-break:break-word;color:inherit;text-decoration:underline;text-underline-offset:.2em}</style>';
check(html.split('</head>').length === 2, 'head boundary changed');
html = html.replace('</head>', css + '</head>');

check((html.match(/<template data-route=/g) || []).length === 37, 'route count changed');
const pcCatalogue = html.match(/<template data-route="\/programs\/pc">[\s\S]*?<\/template>/);
check(!!pcCatalogue && (pcCatalogue[0].match(/<a class="catalog-line[^"]*" href="#\/projects\//g) || []).length === 19, 'PC catalogue count changed');
for (const service of data.webServices) {
  check(html.includes('href="' + service.url + '"'), 'official service URL missing for ' + service.name);
}
for (const program of data.desktopPrograms) {
  check(html.includes(program.version), 'version missing from final HTML for ' + program.name);
}
fs.writeFileSync(output, html);
console.log('R41 version feeds and verified web service URLs applied; 37 routes; PC catalogue 19.');
