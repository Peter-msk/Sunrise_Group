'use strict';

// R40 adds current program status and three new program pages over the R39 build.
require('./assemble-r39.cjs');

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public', 'index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'source', 'r40', 'programs.json'), 'utf8'));
let html = fs.readFileSync(output, 'utf8');

const fail = message => { throw new Error('R40: ' + message); };
const check = (condition, message) => { if (!condition) fail(message); };
const escapeHtml = value => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function replaceOne(source, from, to, label) {
  check(typeof from === 'string' && from.length > 0, 'empty replacement marker: ' + label);
  check(source.split(from).length === 2, 'expected one ' + label + ' marker');
  return source.replace(from, () => to);
}

function replacePatternOne(source, pattern, build, label) {
  const match = source.match(pattern);
  check(!!match, 'missing ' + label);
  return replaceOne(source, match[0], typeof build === 'function' ? build(match) : build, label);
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

function patchCard(template, route, mutate) {
  const pattern = new RegExp('<a class="catalog-line[^"]*" href="#' + route + '">[\\s\\S]*?<\\/a>');
  const match = template.match(pattern);
  check(!!match, 'missing catalogue card ' + route);
  return replaceOne(template, match[0], mutate(match[0]), 'catalogue card ' + route);
}

function cardHtml(project) {
  return '<a class="catalog-line r05-product-card r08-text-row" href="#' + escapeHtml(project.route) + '">' +
    '<div class="catalog-line-name"><small>' + escapeHtml(project.category) + '</small><h3>' + escapeHtml(project.title) + '</h3></div>' +
    '<p>' + escapeHtml(project.cardDescription) + '</p>' +
    '<div class="catalog-line-meta"><b>' + escapeHtml(project.cardStatus) + '</b><small>' + escapeHtml(project.meta) + '</small></div>' +
    '<span aria-hidden="true" class="catalog-arrow">↗</span></a>';
}

function statusRowHtml(project) {
  return '<a class="status-row" href="#' + escapeHtml(project.route) + '"><div><span>' + escapeHtml(project.category) +
    '</span><h3>' + escapeHtml(project.title) + '</h3><p>' + escapeHtml(project.cardDescription) +
    '</p></div><div><b class="r08-state" data-status="active">개발 중</b><small>상세 보기 →</small></div></a>';
}

function featureListHtml(features) {
  return '<ul class="feature-list">' + features.map((item, index) =>
    '<li><span>' + String(index + 1).padStart(2, '0') + '</span>' + escapeHtml(item) + '</li>'
  ).join('') + '</ul>';
}

function workflowHtml(steps) {
  return '<div class="r28-workflow r40-workflow" aria-label="개발·검증 흐름"><h3>개발·검증 흐름</h3><ol>' +
    steps.map((item, index) =>
      '<li><span class="r28-step-index">' + String(index + 1).padStart(2, '0') + '</span><span>' + escapeHtml(item) + '</span></li>'
    ).join('') + '</ol></div>';
}

function detailTemplate(project) {
  const routeHash = '#' + escapeHtml(project.route);
  const features = featureListHtml(project.features);
  const workflow = workflowHtml(project.workflow);
  return '<template data-route="' + escapeHtml(project.route) + '">' +
    '<main style="--r22-top:#16202a;--r22-bottom:#25303c" class="sg3-page sg3-product r19-pc-model" data-design-family="workspace" id="main">' +
      '<section aria-label="프로그램 소개" class="inner-hero project-hero r19-model-hero r20-product-stage">' +
        '<div class="sg3-hero-copy"><a href="#/programs/pc#active-projects">← 개발 중 프로그램 목록</a>' +
          '<p class="eyebrow"><span></span>' + escapeHtml(project.category) + '<!-- --> · <!-- -->개발 중</p>' +
          '<h1>' + escapeHtml(project.title) + '</h1><p>' + escapeHtml(project.lead) + '</p><div class="project-actions"></div></div>' +
        '<figure class="r12-hero-proof"><h2>현재 상태</h2><p><strong>' + escapeHtml(project.currentStatus) + '</strong></p><p>' + escapeHtml(project.notice) + '</p></figure>' +
      '</section>' +
      '<nav aria-label="제품 안내 바로가기" class="r07-product-sections r19-product-jump">' +
        '<a href="' + routeHash + '#specifications">현재 상태</a><a href="' + routeHash + '#features">개발 범위</a></nav>' +
      '<section class="section project-quick r19-specs" id="specifications">' +
        '<div><span>이용 형태</span><strong>PC 개발 중</strong></div>' +
        '<div><span>현재 상태</span><strong>' + escapeHtml(project.currentStatus) + '</strong></div>' +
        '<div><span>공개 상태</span><strong>공개 배포 전</strong></div>' +
      '</section>' +
      '<section class="section project-detail-grid r19-feature-spread r20-feature-layout" id="features">' +
        '<div><p class="section-kicker">개발 범위</p><h2>현재 개발 중인 기능</h2>' + features + '</div>' +
        '<div><p class="section-kicker">진행 단계</p><h2>공개·검증 안내</h2>' + workflow +
          '<div class="r28-product-note">' + escapeHtml(project.notice) + '</div></div>' +
      '</section>' +
    '</main></template>';
}

function updateHomeCounts() {
  patchTemplate('/', template => {
    let next = template;
    next = replaceOne(next, 'PC · WEB <b>16</b>', 'PC · WEB <b>19</b>', 'home PC/WEB count');
    next = replaceOne(next, '소개 제품 <strong>16</strong>개', '소개 제품 <strong>19</strong>개', 'home PC product card count');
    return next;
  });
}

function updateQgisCatalogueTabCount() {
  patchTemplate('/programs/qgis', template => {
    check((template.match(/PC 프로그램 <span>16<\/span>/g) || []).length === 1, 'PC count marker on QGIS page changed');
    return template.replace('PC 프로그램 <span>16</span>', 'PC 프로그램 <span>19</span>');
  });
}

function updateDevelopmentPage() {
  patchTemplate('/development', template => {
    let next = template;
    const eiaHubRow = /<a class="status-row" href="#\/projects\/eia-hub">[\s\S]*?<\/a>/;
    next = replacePatternOne(next, eiaHubRow, '', 'EIA Data Hub development row');
    next = replaceOne(next, '개발 중 2개 · 개발 중지 2개', '개발 중 5개 · 개발 중지 2개', 'PC development total');
    next = replaceOne(next, '<h3>개발 중<span>2개</span></h3>', '<h3>개발 중<span>5개</span></h3>', 'PC active count');
    const activeStart = next.indexOf('<section class="r09-status-section" id="active">');
    const activeEnd = next.indexOf('</div></section>', activeStart);
    check(activeStart >= 0 && activeEnd > activeStart, 'PC active status list boundary missing');
    const activeBlock = next.slice(activeStart, activeEnd + '</div></section>'.length);
    const rows = [data.mobile, ...data.projects].map(statusRowHtml).join('');
    const updatedBlock = replaceOne(activeBlock, '</div></section>', rows + '</div></section>', 'PC active status rows insertion');
    next = replaceOne(next, activeBlock, updatedBlock, 'PC active status list');
    check((updatedBlock.match(/class="status-row"/g) || []).length === 5, 'PC active project count is not five');
    check(!next.includes('href="#/projects/eia-hub"'), 'official EIA Data Hub remains in development list');
    return next;
  });
}

function updatePcCatalogue() {
  patchTemplate('/programs/pc', template => {
    let next = template;
    const pcCountMarkers = (next.match(/PC 프로그램 <span>16<\/span>/g) || []).length;
    check(pcCountMarkers >= 1, 'PC catalogue count marker missing');
    next = next.replace(/PC 프로그램 <span>16<\/span>/g, 'PC 프로그램 <span>19</span>');
    next = next.replace(/QGIS 플러그인 <span>10<\/span>/g, 'QGIS 플러그인 <span>9</span>');
    check((next.match(/QGIS 플러그인 <span>10<\/span>/g) || []).length === 0, 'stale QGIS count remains on PC catalogue');

    next = patchCard(next, data.hub.route, card => {
      let updated = card.replace(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/, '<p>' + escapeHtml(data.hub.cardDescription) + '</p>');
      const meta = updated.match(/<div class="catalog-line-meta">[\s\S]*?<\/div>/);
      check(!!meta, 'EIA Data Hub catalogue status missing');
      return replaceOne(updated, meta[0], '<div class="catalog-line-meta"><b>' + escapeHtml(data.hub.status) +
        '</b><small>' + escapeHtml(data.hub.meta) + '</small></div>', 'EIA Data Hub catalogue status');
    });

    const previousPattern = /<section class="catalog-group r19-gallery-group" data-group-order="5" id="previous">[\s\S]*?<\/section>/;
    next = replacePatternOne(next, previousPattern, match => {
      let group = match[0];
      const mobileCard = new RegExp('<a class="catalog-line[^"]*" href="#' + data.mobile.route + '">[\\s\\S]*?<\\/a>');
      group = replacePatternOne(group, mobileCard, '', 'EIASS Mobile old catalogue card');
      group = replaceOne(group,
        '<h3>기존 등록·분류 확인 중</h3><p>기존 홈페이지에 등록되어 있으나 이번 드라이브 폴더 조회에서 독립 프로젝트 폴더를 확인하지 못한 항목 · 3개</p>',
        '<h3>기능·배포 범위 확인 중</h3><p>세부 기능과 현재 배포 상태를 확인 중인 항목 · 2개</p>',
        'unverified project group description');
      return group;
    }, 'previous catalogue group');

    const cards = [data.mobile, ...data.projects].map(cardHtml).join('');
    const newGroup = '<section class="catalog-group r19-gallery-group" data-group-order="6" id="active-projects">' +
      '<div class="catalog-group-heading"><h3>개발 중인 프로젝트</h3><p>개발·검증 중인 프로그램 · 4개</p></div>' +
      '<div class="catalog-lines">' + cards + '</div></section>';
    next = replaceOne(next, '</div><p class="r07-no-results" hidden="">', newGroup + '</div><p class="r07-no-results" hidden="">',
      'active project catalogue group insertion');
    check((next.match(/<a class="catalog-line[^"]*" href="#\/projects\//g) || []).length === 19,
      'PC catalogue card count is not nineteen');
    check((next.match(/href="#\/projects\/eiass-mobile"/g) || []).length === 1,
      'EIASS Mobile should appear once in the PC catalogue');
    return next;
  });
}

function updateEiaHubDetail() {
  patchTemplate('/projects/eia-hub', template => {
    let next = template;
    const leadPattern = /(<h1[^>]*>Sunrise EIA Data Hub<\/h1>\s*)<p(?:\s[^>]*)?>[\s\S]*?<\/p>/;
    next = replacePatternOne(next, leadPattern, match => match[1] + '<p>' + escapeHtml(data.hub.lead) + '</p>', 'EIA Data Hub hero lead');

    const quickPattern = /<section\b(?=[^>]*\bid="specifications")[^>]*>[\s\S]*?<\/section>/;
    next = replacePatternOne(next, quickPattern,
      '<section class="section project-quick r19-specs" id="specifications">' +
        '<div><span>이용 형태</span><strong>웹 서비스</strong></div>' +
        '<div><span>현재 상태</span><strong>공식 오픈 · 2026.12.08</strong></div>' +
        '<div><span>이용 안내</span><strong>공식 서비스 열기</strong></div>' +
      '</section>', 'EIA Data Hub service status');

    const statusBox = /<div\b(?=[^>]*\bclass="[^"]*\bstatus-box\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
    next = replacePatternOne(next, statusBox,
      '<div class="status-box"><small>서비스 상태</small><strong>공식 오픈 · 2026.12.08</strong><small>이용 안내</small><strong>sunriseeiahub.com</strong></div>',
      'EIA Data Hub service status box');

    next = replaceOne(next, '버전과 개발 상태', '서비스 운영 정보', 'EIA Data Hub status heading');
    next = replaceOne(next, '배포와 개발 현황', '운영 현황', 'EIA Data Hub status section');
    next = next.replace(/개발 중/g, '운영 중');
    const notePattern = /<div class="r28-product-note[^"]*">[\s\S]*?<\/div>/;
    next = replacePatternOne(next, notePattern,
      '<div class="r28-product-note">' + escapeHtml(data.hub.notice) + '</div>', 'EIA Data Hub release note');

    const helpLink = '<a class="detail-help" href="#/help">이용 안내 보기 →</a>';
    const serviceLink = '<a class="detail-help" href="' + escapeHtml(data.hub.serviceUrl) +
      '" target="_blank" rel="noopener noreferrer">공식 서비스 열기 →</a>';
    next = replaceOne(next, helpLink, helpLink + serviceLink, 'EIA Data Hub official service link');
    check(next.includes('href="' + data.hub.serviceUrl + '"'), 'EIA Data Hub official service link missing');
    return next;
  });
}

function updateMobileDetail() {
  patchTemplate(data.mobile.route, template => {
    let next = template;
    const leadPattern = /(<h1[^>]*>Sunrise EIASS Mobile<\/h1>\s*)<p(?:\s[^>]*)?>[\s\S]*?<\/p>/;
    next = replacePatternOne(next, leadPattern, match => match[1] + '<p>' + escapeHtml(data.mobile.lead) + '</p>', 'EIASS Mobile hero lead');

    const quickPattern = /<section\b(?=[^>]*\bid="specifications")[^>]*>[\s\S]*?<\/section>/;
    next = replacePatternOne(next, quickPattern,
      '<section class="section project-quick r19-specs" id="specifications">' +
        '<div><span>이용 형태</span><strong>모바일 프로그램</strong></div>' +
        '<div><span>현재 상태</span><strong>' + escapeHtml(data.mobile.currentStatus) + '</strong></div>' +
        '<div><span>공개 상태</span><strong>정식 공개 전</strong></div>' +
      '</section>', 'EIASS Mobile development status');

    const featurePattern = /<ul class="feature-list">[\s\S]*?<\/ul>/;
    next = replacePatternOne(next, featurePattern, featureListHtml(data.mobile.features), 'EIASS Mobile feature list');

    const notePattern = /<p\b(?=[^>]*\bclass="[^"]*distribution-note[^"]*")[^>]*>[\s\S]*?<\/p>/;
    next = replacePatternOne(next, notePattern,
      '<p class="distribution-note r05-note">' + escapeHtml(data.mobile.notice) + '</p>', 'EIASS Mobile release note');

    const statusBox = /<div\b(?=[^>]*\bclass="[^"]*\bstatus-box\b[^"]*")[^>]*>[\s\S]*?<\/div>/;
    next = replacePatternOne(next, statusBox,
      '<div class="status-box"><small>배포 정보</small><strong>정식 공개 전</strong><small>개발 상태</small><strong>' +
      escapeHtml(data.mobile.currentStatus) + '</strong></div>', 'EIASS Mobile status box');

    next = next.replace(/상태 확인 필요/g, '정식 공개 전');
    next = next.replace(/상태 확인 중/g, '개발 중 · v4.7.0');
    next = next.replace(/공개 미정/g, '정식 공개 전');
    return next;
  });
}

function insertNewDetailPages() {
  const routes = data.projects.map(project => project.route);
  routes.forEach(route => check(!html.includes('<template data-route="' + route + '">'), 'route already exists ' + route));
  const runtimePattern = /<script src="\/assets\/r38\/portal-main-[a-f0-9]{64}\.js"><\/script>/;
  const runtime = html.match(runtimePattern);
  check(!!runtime, 'R38 router script tag missing');
  const scriptStart = html.indexOf(runtime[0]);
  const pages = data.projects.map(detailTemplate).join('');
  html = html.slice(0, scriptStart) + pages + html.slice(scriptStart);
}

updatePcCatalogue();
updateHomeCounts();
updateQgisCatalogueTabCount();
updateDevelopmentPage();
updateEiaHubDetail();
updateMobileDetail();
insertNewDetailPages();

check((html.match(/<template data-route="/g) || []).length === 37, 'expected 37 route templates after R40');
check((html.match(/<a class="catalog-line[^"]*" href="#\/projects\//g) || []).length === 28,
  'expected 28 PC and QGIS catalogue cards after R40');
check((html.match(/class="r28-workflow" id="workflow"/g) || []).length === 25,
  'the 25 existing product workflow anchors must be retained');

const temp = output + '.r40.tmp';
try {
  fs.writeFileSync(temp, html);
  fs.renameSync(temp, output);
} finally {
  if (fs.existsSync(temp)) fs.unlinkSync(temp);
}
console.log('R40 program catalogue and status pages assembled over R39.');
