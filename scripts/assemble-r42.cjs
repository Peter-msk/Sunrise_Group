'use strict';

// R42 aligns version, deployment and development-language details.
require('./assemble-r41.cjs');

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public', 'index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'source', 'r42', 'program-updates.json'), 'utf8'));
let html = fs.readFileSync(output, 'utf8');

const fail = message => { throw new Error('R42: ' + message); };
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
  check(!!match, 'missing card ' + route);
  html = replaceOne(html, match[0], mutate(match[0]), 'card ' + route);
}

function setCardMeta(card, status, meta, label) {
  const match = card.match(/<div class="catalog-line-meta">[\\s\\S]*?<\\/div>/);
  check(!!match, 'missing card metadata ' + label);
  const next = '<div class="catalog-line-meta"><b>' + escapeHtml(status) + '</b><small>' + escapeHtml(meta) + '</small></div>';
  return replaceOne(card, match[0], next, 'card metadata ' + label);
}

function statusBox(version, status) {
  return '<div class="status-box"><small>버전</small><strong>' + escapeHtml(version) +
    '</strong><small>현재 상태</small><strong>' + escapeHtml(status) + '</strong></div>';
}

function addSpecRows(template, rows, label) {
  const pattern = /<section\\b(?=[^>]*\\bid="specifications")[^>]*>[\\s\\S]*?<\\/section>/;
  const match = template.match(pattern);
  check(!!match, 'missing product details section ' + label);
  const opening = match[0].match(/^<section\\b[^>]*>/)[0];
  let body = match[0].slice(opening.length, -'</section>'.length);
  for (const [name, value] of rows) {
    const escaped = escapeHtml(name).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');
    const rowPattern = new RegExp('<div>\\\\s*<span>' + escaped + '</span>\\\\s*<strong[^>]*>[\\\\s\\\\S]*?</strong>\\\\s*</div>');
    const found = body.match(rowPattern);
    const row = '<div><span>' + escapeHtml(name) + '</span><strong>' + escapeHtml(value) + '</strong></div>';
    if (found) body = replaceOne(body, found[0], row, name + ' row ' + label);
    else body += row;
  }
  return replaceOne(template, match[0], opening + body + '</section>', 'product detail rows ' + label);
}

function patchProductNote(template, note, label) {
  const markup = '<div class="r28-product-note">' + escapeHtml(note) + '</div>';
  const pattern = /<div\\b(?=[^>]*\\bclass="[^"]*\\br28-product-note\\b[^"]*")[^>]*>[\\s\\S]*?<\\/div>/;
  const match = template.match(pattern);
  if (match) return replaceOne(template, match[0], markup, 'product note ' + label);
  const status = template.match(/<div\\b(?=[^>]*\\bclass="[^"]*\\bstatus-box\\b[^"]*")[^>]*>[\\s\\S]*?<\\/div>/);
  check(!!status, 'missing product note insertion point ' + label);
  return replaceOne(template, status[0], status[0] + markup, 'product note insertion ' + label);
}

for (const program of data.desktopPrograms) {
  patchTemplate(program.route, template => {
    const statusPattern = /<div\\b(?=[^>]*\\bclass="[^"]*\\bstatus-box\\b[^"]*")[^>]*>[\\s\\S]*?<\\/div>/;
    const status = template.match(statusPattern);
    check(!!status, 'missing status box ' + program.route);
    let next = replaceOne(template, status[0], statusBox(program.version, program.status), 'status box ' + program.route);
    next = addSpecRows(next, [...(program.specRows || []), ['개발 언어', program.language]], program.route);
    next = patchProductNote(next, program.note, program.route);
    return next;
  });
  if (program.card) {
    patchCard(program.route, card => setCardMeta(card, program.card.status, program.card.meta, program.route));
  }
}

for (const project of data.developmentProjects) {
  patchTemplate(project.route, template => addSpecRows(template, [['개발 언어', project.language]], project.route));
}

for (const plugin of data.qgisPlugins) {
  patchTemplate(plugin.route, template => addSpecRows(template, [['개발 언어', plugin.language]], plugin.route));
}

for (const service of data.webServices) {
  patchTemplate(service.route, template => {
    let next = addSpecRows(template, [['개발 언어', service.language]], service.route);
    next = patchProductNote(next, service.note, service.route);
    return next;
  });
}

for (const [from, to] of Object.values(data.screenshotNotes)) {
  check(html.includes(from), 'missing screenshot label: ' + from);
  html = html.split(from).join(to);
}
check(html.includes('Worker #323'), 'expected previous EIA Hub worker marker');
html = html.split('Worker #323').join('Worker #328');
const staleHubCaption = '실제 실행 화면은 아직 등록하지 않았습니다.';
check(html.includes(staleHubCaption), 'missing outdated EIA Hub screenshot caption');
html = html.split(staleHubCaption).join('상단 이미지는 2026.11.21 개발본 캡처이며 현재 운영 화면과 다를 수 있습니다.');

const routes = (html.match(/<template data-route=/g) || []).length;
check(routes === 37, 'route count changed');
const pc = html.match(/<template data-route="\\/programs\\/pc">[\\s\\S]*?<\\/template>/);
const qgis = html.match(/<template data-route="\\/programs\\/qgis">[\\s\\S]*?<\\/template>/);
check(!!pc && (pc[0].match(/<a class="catalog-line[^"]*" href="#\\/projects\\//g) || []).length === 19, 'PC catalogue count changed');
check(!!qgis && (qgis[0].match(/<a class="catalog-line[^"]*" href="#\\/projects\\//g) || []).length === 9, 'QGIS catalogue count changed');
for (const program of data.desktopPrograms) {
  const start = html.indexOf('<template data-route="' + program.route + '">');
  const end = html.indexOf('</template>', start);
  const page = html.slice(start, end);
  check(page.includes(program.version), 'version missing ' + program.route);
  check(page.includes(program.language), 'language missing ' + program.route);
  check(!/GitHub|latest\\.json|Peter-msk/i.test(page), 'repository detail leaked into ' + program.route);
}
for (const service of data.webServices) {
  check(html.includes(service.versionLabel), 'web service version missing ' + service.route);
  check(html.includes(service.language), 'web service language missing ' + service.route);
}
check(!html.includes('Worker #323'), 'stale EIA Hub deployment remains');
check(!html.includes(staleHubCaption), 'stale EIA Hub screenshot caption remains');
fs.writeFileSync(output, html);
console.log('R42 aligned versions, languages, service deployment, and screenshot labels; 37 routes; PC 19; QGIS 9.');
