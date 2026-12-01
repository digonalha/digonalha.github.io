window.Shell = window.Shell || {};

window.Shell.Utils = (function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderPromptHtml(data, path) {
    return (
      `<span class="c-user">${escapeHtml(data.user)}</span>` +
      `<span class="c-dim">@</span>` +
      `<span class="c-host">${escapeHtml(data.host)}</span>` +
      `<span class="c-dim">:</span>` +
      `<span class="c-path">${escapeHtml(path)}</span>` +
      `<span class="c-bright">$</span>`
    );
  }

  function cmdButton(cmd, label = cmd, extraClass = '') {
    const inner = extraClass
      ? `<span class="${escapeHtml(extraClass)}">${escapeHtml(label)}</span>`
      : escapeHtml(label);
    return `<button type="button" class="inline-cmd" data-run="${escapeHtml(cmd)}">${inner}</button>`;
  }

  function makeBar(percent, width = 18) {
    const filled = Math.round((percent / 100) * width);
    const empty = Math.max(0, width - filled);
    return `[${'#'.repeat(filled)}${'-'.repeat(empty)}]`;
  }

  function resolvePath(target, currentDir) {
    if (!target || target === '~') return '~';
    if (target === '..') return '~';
    if (target === '.') return currentDir;

    const clean = target.replace(/\/+$/, '');
    if (clean === 'projects' || clean === '~/projects') return '~/projects';
    if (clean === 'logs' || clean === '~/logs') return '~/logs';
    return null;
  }

  return {
    escapeHtml,
    renderPromptHtml,
    cmdButton,
    makeBar,
    resolvePath,
  };
})();
