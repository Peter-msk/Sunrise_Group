'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('public/index.html', 'utf8');
const data = JSON.parse(fs.readFileSync('source/r42/program-updates.json', 'utf8'));

assert.equal(data.version, 'R42');
assert.equal(data.checkedOn, '2026-12-09');
assert.equal((html.match(/<template data-route=/g) || []).length, 39);
const pc = (html.match(/<template data-route="\/programs\/pc">[\s\S]*?<\/template>/) || [])[0];
const qgis = (html.match(/<template data-route="\/programs\/qgis">[\s\S]*?<\/template>/) || [])[0];
assert.ok(pc && qgis);
assert.equal((pc.match(/<a class="catalog-line[^"]*" href="#\/projects\//g) || []).length, 19);
assert.equal((qgis.match(/<a class="catalog-line[^"]*" href="#\/projects\//g) || []).length, 9);

for (const program of data.desktopPrograms) {
  const start = html.indexOf('<template data-route="' + program.route + '">');
  const end = html.indexOf('</template>', start);
  const page = html.slice(start, end);
  assert.ok(start >= 0 && end > start, program.route + ' exists');
  assert.ok(page.includes(program.version), program.route + ' version');
  assert.ok(page.includes(program.language), program.route + ' development language');
  assert.doesNotMatch(page, /GitHub|latest\.json|Peter-msk/i, program.route + ' does not expose repository source');
}
for (const project of data.developmentProjects) {
  const start = html.indexOf('<template data-route="' + project.route + '">');
  const end = html.indexOf('</template>', start);
  assert.ok(html.slice(start, end).includes(project.language), project.route + ' development language');
}
for (const plugin of data.qgisPlugins) {
  const start = html.indexOf('<template data-route="' + plugin.route + '">');
  const end = html.indexOf('</template>', start);
  assert.ok(html.slice(start, end).includes(plugin.language), plugin.route + ' development language');
}
for (const service of data.webServices) {
  const start = html.indexOf('<template data-route="' + service.route + '">');
  const end = html.indexOf('</template>', start);
  const page = html.slice(start, end);
  assert.ok(page.includes(service.versionLabel), service.route + ' version');
  assert.ok(page.includes(service.language), service.route + ' development language');
}
assert.match(html, /Cloudflare Worker #328 · 공식 오픈 2026\.12\.08/);
assert.doesNotMatch(html, /Worker #323/);
assert.doesNotMatch(html, /실제 실행 화면은 아직 등록하지 않았습니다/);
assert.match(html, /v3\.7\.7 기준/);
assert.match(html, /v1\.1\.0 기준/);
assert.match(html, /상단 이미지는 2026\.11\.21 개발본 캡처/);
assert.match(html, /비공개 배포 전용/);
assert.match(html, /Windows 실기 검증 대기/);
assert.match(html, /배포 검증 필요/);
for (const route of ['/programs/mcp','/projects/eiass-mcp']) {
  const marker='<template data-route="'+route+'">';
  const start=html.indexOf(marker), end=html.indexOf('</template>',start);
  assert.ok(start>=0&&end>start);
  const page=html.slice(start,end);
  assert.match(page,/Sunrise EIASS MCP/);
  assert.doesNotMatch(page,/github(?:usercontent)?\.com|Peter-msk|Sunrise[-_]MCP|EIASS_MCP|https?:\/\/|<img\b|<canvas\b|<figure\b|data-scene=/i);
}
assert.match(html, /id="program-submenu"[^>]*>[\s\S]*?href="#\/programs\/mcp"/);
assert.match(html, /class="r05-mobile-child" href="#\/programs\/mcp"/);
console.log('R43 content QA passed; all R42 content assertions retained.');
