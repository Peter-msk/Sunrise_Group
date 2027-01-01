/* Group website appearance only. Synchronous initialization prevents a light flash. */
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'sunrise_group_theme_v1';
  const modes = ['system', 'light', 'dark'];
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let mode = 'system';
  function stored() {
    try { const value = localStorage.getItem(key); return modes.includes(value) ? value : 'system'; }
    catch { return null; }
  }
  function apply() {
    const theme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
    root.dataset.theme = theme;
    root.dataset.themeMode = mode;
    const control = document.getElementById('group-theme');
    if (control) {
      control.value = mode;
      control.title = '화면 테마: ' + ({system:'시스템 설정',light:'라이트 모드',dark:'다크 모드'}[mode]);
    }
  }
  mode = stored() || 'system';
  apply();
  function systemChanged() { if (mode === 'system') apply(); }
  if (media.addEventListener) media.addEventListener('change', systemChanged);
  else media.addListener(systemChanged);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { mode = stored() || 'system'; apply(); }
  });
  window.addEventListener('pageshow', () => { mode = stored() || mode; apply(); });
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('group-theme');
    if (!control) return;
    apply();
    control.addEventListener('change', () => {
      mode = modes.includes(control.value) ? control.value : 'system';
      try { localStorage.setItem(key, mode); } catch { /* Preference remains active for this page. */ }
      apply();
    });
  }, {once:true});
})();
