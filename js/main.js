(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  const Utils = window.Shell.Utils;
  const { escapeHtml, renderPromptHtml, cmdButton } = Utils;

  const outputEl = document.getElementById('output');
  const formEl = document.getElementById('prompt-form');
  const inputEl = document.getElementById('cmd-input');
  const promptLabelEl = document.getElementById('prompt-label');
  const terminalBodyEl = document.getElementById('terminal-body');
  const terminalTitleEl = document.getElementById('terminal-title');
  const hintEl = document.getElementById('autocomplete-hint');
  const btnTheme = document.getElementById('btn-theme');
  const themeLabel = document.getElementById('theme-label');
  const btnCrt = document.getElementById('btn-crt');
  const crtLabel = document.getElementById('crt-label');
  const clockEl = document.getElementById('clock');

  const THEMES = ['green', 'amber', 'linux'];
  let currentThemeIdx = 0;
  let crtEnabled = true;
  let cwd = '~';

  const history = [];
  let historyIdx = -1;

  function updatePrompt() {
    promptLabelEl.innerHTML = renderPromptHtml(DATA, cwd);
    terminalTitleEl.textContent = `${DATA.user}@${DATA.host}: ${cwd} (bash)`;
    document.title = `${DATA.user}@${DATA.host}:${cwd}$`;
  }

  function setTheme(idx) {
    currentThemeIdx = idx;
    const name = THEMES[currentThemeIdx];
    document.documentElement.setAttribute('data-theme', name);
    themeLabel.textContent = name;
  }

  function setCrt(enabled) {
    crtEnabled = enabled;
    document.documentElement.setAttribute('data-crt', enabled ? 'on' : 'off');
    crtLabel.textContent = enabled ? 'on' : 'off';
  }

  function clearOutput() {
    outputEl.innerHTML = '';
  }

  const state = {
    getCwd: () => cwd,
    setCwd: (next) => {
      cwd = next;
      updatePrompt();
    },
    getThemes: () => THEMES,
    getThemeName: () => THEMES[currentThemeIdx],
    setTheme,
    isCrtEnabled: () => crtEnabled,
    setCrt,
    clearOutput,
    getHistory: () => history,
  };

  const renderer = window.Shell.Renderer.create(DATA, Utils);
  const COMMANDS = window.Shell.Commands.create(DATA, Utils, renderer, state);

  function scrollToBottom() {
    terminalBodyEl.scrollTop = terminalBodyEl.scrollHeight;
  }

  function appendOutput(cmdText, htmlContent, showPrompt = true) {
    const entry = document.createElement('div');
    entry.className = 'cmd-entry';

    if (showPrompt) {
      const echo = document.createElement('div');
      echo.className = 'cmd-echo';
      echo.innerHTML = `<span class="prompt-label">${renderPromptHtml(DATA, cwd)}</span><span class="c-bright">${escapeHtml(cmdText)}</span>`;
      entry.appendChild(echo);
    }

    if (htmlContent) {
      const out = document.createElement('div');
      out.className = 'cmd-output';
      out.innerHTML = htmlContent;
      entry.appendChild(out);
    }

    outputEl.appendChild(entry);
    scrollToBottom();
  }

  function getCompletions(input) {
    const trimmed = input.trimStart();
    const parts = trimmed.split(/\s+/);
    const cmdNames = Object.keys(COMMANDS);

    if (parts.length <= 1 && !trimmed.endsWith(' ')) {
      return cmdNames.filter((c) => c.startsWith(parts[0] || '')).sort();
    }

    const cmd = parts[0];
    const arg = parts[parts.length - 1] || '';

    if (cmd === 'theme') {
      return THEMES.filter((t) => t.startsWith(arg));
    }
    if (cmd === 'crt') {
      return ['on', 'off'].filter((v) => v.startsWith(arg));
    }
    if (cmd === 'cd' || cmd === 'ls') {
      const dirs = ['projects/', 'logs/', '~'];
      return dirs.filter((d) => d.startsWith(arg));
    }
    if (cmd === 'cat') {
      const files = [
        'README.md',
        'skills.conf',
        'contact.txt',
        ...DATA.projects.map((p) => (cwd === '~/projects' ? p.slug : `projects/${p.slug}`)),
        ...DATA.logs.map((l) => (cwd === '~/logs' ? l.slug : `logs/${l.slug}`)),
      ];
      return files.filter((f) => f.startsWith(arg));
    }
    return [];
  }

  function executeCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      appendOutput('', '', true);
      return;
    }

    if (history[history.length - 1] !== trimmed) {
      history.push(trimmed);
    }
    historyIdx = history.length;

    const parts = trimmed.split(/\s+/);
    const cmdName = parts[0].toLowerCase();
    const args = parts.slice(1);

    const handler = COMMANDS[cmdName];
    if (!handler) {
      appendOutput(
        trimmed,
        `<span class="c-red">bash: ${escapeHtml(cmdName)}: comando não encontrado.</span> Digite ${cmdButton('help')} para ver os comandos.`,
        true
      );
      return;
    }

    const result = handler.run(args);
    if (result !== null) {
      appendOutput(trimmed, result, true);
    }
  }

  function updateAutocompleteHint() {
    const val = inputEl.value;
    if (!val) {
      hintEl.textContent = '';
      return;
    }
    const matches = getCompletions(val);
    if (matches.length === 1) {
      const parts = val.split(/\s+/);
      const last = parts[parts.length - 1];
      if (matches[0].startsWith(last) && matches[0] !== last) {
        const suffix = matches[0].slice(last.length);
        hintEl.textContent = ' '.repeat(val.length) + suffix;
        return;
      }
    }
    hintEl.textContent = '';
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = '';
    hintEl.textContent = '';
    executeCommand(val);
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const val = inputEl.value;
      const matches = getCompletions(val);
      if (matches.length === 1) {
        const parts = val.trimStart().split(/\s+/);
        if (parts.length <= 1 && !val.endsWith(' ')) {
          inputEl.value = matches[0] + ' ';
        } else {
          parts[parts.length - 1] = matches[0];
          inputEl.value = parts.join(' ');
        }
        hintEl.textContent = '';
      } else if (matches.length > 1) {
        appendOutput(val, `<span class="c-dim">${matches.map(escapeHtml).join('   ')}</span>`, true);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx -= 1;
        inputEl.value = history[historyIdx];
        updateAutocompleteHint();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx < history.length - 1) {
        historyIdx += 1;
        inputEl.value = history[historyIdx];
      } else {
        historyIdx = history.length;
        inputEl.value = '';
      }
      updateAutocompleteHint();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      clearOutput();
    }
  });

  inputEl.addEventListener('input', updateAutocompleteHint);

  function runFromClick(cmd) {
    clearOutput();
    executeCommand(cmd);
    if (cmd.startsWith('cd ')) {
      executeCommand('ls');
    }
    inputEl.focus();
  }

  terminalBodyEl.addEventListener('click', (e) => {
    const targetCmd = e.target.closest('[data-run]');
    if (targetCmd) {
      runFromClick(targetCmd.getAttribute('data-run'));
      return;
    }

    if (window.getSelection().toString() === '' && !e.target.closest('a, button')) {
      inputEl.focus();
    }
  });

  document.querySelectorAll('.nav-cmd').forEach((btn) => {
    btn.addEventListener('click', () => {
      runFromClick(btn.getAttribute('data-cmd'));
    });
  });

  btnTheme.addEventListener('click', () => {
    setTheme((currentThemeIdx + 1) % THEMES.length);
    inputEl.focus();
  });

  btnCrt.addEventListener('click', () => {
    setCrt(!crtEnabled);
    inputEl.focus();
  });

  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('pt-BR', { hour12: false });
  }
  updateClock();
  setInterval(updateClock, 1000);

  function init() {
    updatePrompt();
    const welcome =
      `<div class="c-dim">Linux ${escapeHtml(DATA.host)} 6.8.0-crt · última sessão: ${escapeHtml(new Date().toLocaleDateString('pt-BR'))}</div>\n` +
      renderer.renderNeofetch(state, true);

    appendOutput('', welcome, false);
    appendOutput('ls -lt ~/logs | head -n 5', renderer.renderLogs(5), true);
    appendOutput('', `<div class="c-dim">Dica: digite ${cmdButton('help')} para ver todos os comandos ou clique nos atalhos acima.</div>`, false);
    inputEl.focus();
  }

  init();
})();
