(function () {
  'use strict';

  const DATA = window.SITE_DATA;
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
  let cwd = '~'; // '~', '~/projects', '~/logs'

  const history = [];
  let historyIdx = -1;

  // -------------------------------------------------------
  // Utilitários
  // -------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderPromptHtml(path = cwd) {
    return (
      `<span class="c-user">${escapeHtml(DATA.user)}</span>` +
      `<span class="c-dim">@</span>` +
      `<span class="c-host">${escapeHtml(DATA.host)}</span>` +
      `<span class="c-dim">:</span>` +
      `<span class="c-path">${escapeHtml(path)}</span>` +
      `<span class="c-bright">$</span>`
    );
  }

  function updatePrompt() {
    promptLabelEl.innerHTML = renderPromptHtml(cwd);
    terminalTitleEl.textContent = `${DATA.user}@${DATA.host}: ${cwd} (bash)`;
    document.title = `${DATA.user}@${DATA.host}:${cwd}$`;
  }

  function scrollToBottom() {
    terminalBodyEl.scrollTop = terminalBodyEl.scrollHeight;
  }

  function appendOutput(cmdText, htmlContent, showPrompt = true) {
    const entry = document.createElement('div');
    entry.className = 'cmd-entry';

    if (showPrompt) {
      const echo = document.createElement('div');
      echo.className = 'cmd-echo';
      echo.innerHTML = `${renderPromptHtml(cwd)} <span class="c-bright">${escapeHtml(cmdText)}</span>`;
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

  function cmdButton(cmd, label = cmd) {
    return `<button type="button" class="inline-cmd" data-run="${escapeHtml(cmd)}">${escapeHtml(label)}</button>`;
  }

  function makeBar(percent, width = 18) {
    const filled = Math.round((percent / 100) * width);
    const empty = Math.max(0, width - filled);
    return `[${'#'.repeat(filled)}${'-'.repeat(empty)}]`;
  }

  // -------------------------------------------------------
  // Sistema de Arquivos Virtual
  // -------------------------------------------------------
  function resolvePath(target) {
    if (!target || target === '~') return '~';
    if (target === '..') return '~';
    if (target === '.') return cwd;

    const clean = target.replace(/\/+$/, '');
    if (clean === 'projects' || clean === '~/projects') return '~/projects';
    if (clean === 'logs' || clean === '~/logs') return '~/logs';
    return null;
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

  // -------------------------------------------------------
  // Renderizadores das Seções
  // -------------------------------------------------------
  function renderNeofetch(includeBio = true) {
    const infoLines = [
      `<span class="c-user">${escapeHtml(DATA.user)}</span>@<span class="c-host">${escapeHtml(DATA.host)}</span>`,
      `<span class="c-dim">-------------------------</span>`,
      `<span class="c-cyan">Role:</span>     ${escapeHtml(DATA.title)}`,
      `<span class="c-cyan">OS:</span>       ${escapeHtml(DATA.os)}`,
      `<span class="c-cyan">Shell:</span>    ${escapeHtml(DATA.shell)}`,
      `<span class="c-cyan">Editor:</span>   ${escapeHtml(DATA.editor)}`,
      `<span class="c-cyan">Location:</span> ${escapeHtml(DATA.location)}`,
      `<span class="c-cyan">Theme:</span>    ${escapeHtml(THEMES[currentThemeIdx])} (CRT ${crtEnabled ? 'on' : 'off'})`,
    ].join('\n');

    let html = `<div class="neofetch-grid">` +
      `<pre class="ascii-art">${escapeHtml(DATA.asciiArt)}</pre>` +
      `<div class="neofetch-info">${infoLines}</div>` +
      `</div>`;

    if (includeBio) {
      html += `<div class="section-box">${escapeHtml(DATA.bio)}</div>`;
    }
    return html;
  }

  function renderProjects() {
    const cards = DATA.projects
      .map((p) => {
        const tags = p.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
        const repoLink = p.repo
          ? `<a class="term-link" href="${escapeHtml(p.repo)}" target="_blank" rel="noopener noreferrer">[GitHub]</a>`
          : '';
        const demoLink = p.demo
          ? ` <a class="term-link" href="${escapeHtml(p.demo)}" target="_blank" rel="noopener noreferrer">[Demo]</a>`
          : '';

        return (
          `<div class="card-item">` +
          `<div><span class="c-exec">${escapeHtml(p.name)}</span> ` +
          `<span class="c-yellow">[${escapeHtml(p.status)}]</span> ` +
          `${repoLink}${demoLink}</div>` +
          `<div class="c-dim">${escapeHtml(p.description)}</div>` +
          `<div>${tags}</div>` +
          `</div>`
        );
      })
      .join('');

    return `<div class="c-cyan">~/projects (${DATA.projects.length} itens):</div>\n${cards}`;
  }

  function renderSkills() {
    const blocks = DATA.skills
      .map((group) => {
        const rows = group.items
          .map(
            (s) =>
              `<div class="skill-row">` +
              `<span class="skill-name">${escapeHtml(s.name)}</span>` +
              `<span class="skill-bar">${makeBar(s.level)}</span>` +
              `<span class="c-yellow">${s.level}%</span>` +
              `</div>`
          )
          .join('');
        return `<div class="c-magenta">[${escapeHtml(group.category)}]</div>${rows}`;
      })
      .join('\n');

    return `<div class="section-box">${blocks}</div>`;
  }

  function renderLogs() {
    const items = DATA.logs
      .map(
        (log) =>
          `<div class="card-item">` +
          `<div><span class="c-yellow">${escapeHtml(log.date)}</span> · ` +
          `${cmdButton(`cat logs/${log.slug}`, log.title)}</div>` +
          `<div class="c-dim">${escapeHtml(log.summary)}</div>` +
          `</div>`
      )
      .join('');

    return (
      `<div class="c-cyan">~/logs (clique em um título ou use ` +
      `<span class="c-yellow">cat logs/&lt;arquivo&gt;</span>):</div>\n${items}`
    );
  }

  function renderContact() {
    const c = DATA.contact;
    const rows = [
      `<span class="c-cyan">Email:</span>    <a class="term-link" href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a>`,
      `<span class="c-cyan">GitHub:</span>   <a class="term-link" href="${escapeHtml(c.github)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.github)}</a>`,
      `<span class="c-cyan">LinkedIn:</span> <a class="term-link" href="${escapeHtml(c.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.linkedin)}</a>`,
      `<span class="c-cyan">Website:</span>  <a class="term-link" href="${escapeHtml(c.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.website)}</a>`,
    ].join('\n');

    return `<div class="section-box">${rows}</div>`;
  }

  // -------------------------------------------------------
  // Comandos do Shell
  // -------------------------------------------------------
  const COMMANDS = {
    help: {
      desc: 'Lista os comandos disponíveis',
      run() {
        const list = [
          ['whoami', 'Sobre mim e informações do sistema (neofetch)'],
          ['projects', 'Lista projetos do portfólio'],
          ['skills', 'Mostra stack técnica e ferramentas'],
          ['logs', 'Lista notas e posts (blog)'],
          ['contact', 'Links de contato e redes sociais'],
          ['ls [dir]', 'Lista arquivos e diretórios (~, projects, logs)'],
          ['cd <dir>', 'Navega entre diretórios virtuais'],
          ['cat <arq>', 'Lê o conteúdo de um arquivo (ex: cat README.md)'],
          ['theme <t>', 'Troca o tema: green, amber ou linux'],
          ['crt on|off', 'Liga ou desliga as linhas de scanline CRT'],
          ['clear', 'Limpa a tela do terminal (ou Ctrl+L)'],
        ]
          .map(
            ([cmd, desc]) =>
              `  ${cmdButton(cmd.split(' ')[0], cmd.padEnd(12, ' '))} <span class="c-dim">-</span> ${escapeHtml(desc)}`
          )
          .join('\n');

        return `<span class="c-cyan">Comandos disponíveis:</span>\n${list}`;
      },
    },

    whoami: {
      desc: 'Sobre mim e bio',
      run() {
        return renderNeofetch(true);
      },
    },

    about: {
      desc: 'Alias para whoami',
      run() {
        return renderNeofetch(true);
      },
    },

    neofetch: {
      desc: 'Informações do sistema',
      run() {
        return renderNeofetch(false);
      },
    },

    projects: {
      desc: 'Lista projetos',
      run() {
        return renderProjects();
      },
    },

    skills: {
      desc: 'Mostra habilidades',
      run() {
        return renderSkills();
      },
    },

    logs: {
      desc: 'Lista notas / blog',
      run() {
        return renderLogs();
      },
    },

    blog: {
      desc: 'Alias para logs',
      run() {
        return renderLogs();
      },
    },

    contact: {
      desc: 'Contato e redes',
      run() {
        return renderContact();
      },
    },

    pwd: {
      desc: 'Mostra o diretório atual',
      run() {
        const real = cwd === '~' ? `/home/${DATA.user}` : `/home/${DATA.user}/${cwd.slice(2)}`;
        return escapeHtml(real);
      },
    },

    cd: {
      desc: 'Muda de diretório',
      run(args) {
        const target = args[0] || '~';
        const resolved = resolvePath(target);
        if (!resolved) {
          return `<span class="c-red">bash: cd: ${escapeHtml(target)}: Arquivo ou diretório inexistente</span>`;
        }
        cwd = resolved;
        updatePrompt();
        return '';
      },
    },

    ls: {
      desc: 'Lista conteúdo do diretório',
      run(args) {
        const targetDir = args[0] ? resolvePath(args[0]) : cwd;
        if (!targetDir) {
          return `<span class="c-red">ls: não foi possível acessar '${escapeHtml(args[0])}': Diretório inexistente</span>`;
        }

        if (targetDir === '~') {
          return [
            cmdButton('cd projects', '<span class="c-dir">projects/</span>'),
            cmdButton('cd logs', '<span class="c-dir">logs/</span>'),
            cmdButton('cat README.md', 'README.md'),
            cmdButton('cat skills.conf', '<span class="c-cyan">skills.conf</span>'),
            cmdButton('cat contact.txt', '<span class="c-cyan">contact.txt</span>'),
          ]
            .map((item) => item)
            .join('   ');
        }

        if (targetDir === '~/projects') {
          return DATA.projects
            .map((p) => cmdButton(`cat projects/${p.slug}`, `<span class="c-exec">${escapeHtml(p.slug)}</span>`))
            .join('   ');
        }

        if (targetDir === '~/logs') {
          return DATA.logs
            .map((l) => cmdButton(`cat logs/${l.slug}`, `<span class="c-yellow">${escapeHtml(l.slug)}</span>`))
            .join('\n');
        }
        return '';
      },
    },

    cat: {
      desc: 'Exibe conteúdo de um arquivo',
      run(args) {
        const target = args[0];
        if (!target) {
          return `<span class="c-red">uso: cat &lt;arquivo&gt;</span> (ex: ${cmdButton('cat README.md')})`;
        }

        const norm = target.replace(/^\.\//, '');
        if (norm === 'README.md' && cwd === '~') {
          return `<div class="section-box">${escapeHtml(DATA.bio)}</div>`;
        }
        if (norm === 'skills.conf' && cwd === '~') {
          return renderSkills();
        }
        if (norm === 'contact.txt' && cwd === '~') {
          return renderContact();
        }

        const projSlug = norm.startsWith('projects/') ? norm.slice(9) : cwd === '~/projects' ? norm : null;
        if (projSlug) {
          const proj = DATA.projects.find((p) => p.slug === projSlug);
          if (proj) {
            const links = [
              proj.repo ? `<a class="term-link" href="${escapeHtml(proj.repo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.repo)}</a>` : '',
              proj.demo ? `<a class="term-link" href="${escapeHtml(proj.demo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.demo)}</a>` : '',
            ]
              .filter(Boolean)
              .join(' | ');
            return (
              `<div class="card-item">` +
              `<div class="c-exec">${escapeHtml(proj.name)}</div>` +
              `<div>${escapeHtml(proj.description)}</div>` +
              `<div class="c-dim">Stack: ${escapeHtml(proj.tech.join(', '))}</div>` +
              `<div>${links}</div>` +
              `</div>`
            );
          }
        }

        const logSlug = norm.startsWith('logs/') ? norm.slice(5) : cwd === '~/logs' ? norm : null;
        if (logSlug) {
          const log = DATA.logs.find((l) => l.slug === logSlug);
          if (log) {
            return (
              `<div class="c-dim">[${escapeHtml(log.date)}]</div>` +
              `<div class="section-box">${escapeHtml(log.content)}</div>`
            );
          }
        }

        return `<span class="c-red">cat: ${escapeHtml(target)}: Arquivo ou diretório inexistente</span>`;
      },
    },

    theme: {
      desc: 'Altera o tema de cores',
      run(args) {
        const next = args[0];
        if (!next) {
          return `Tema atual: <span class="c-yellow">${THEMES[currentThemeIdx]}</span>. Opções: ${THEMES.map((t) => cmdButton(`theme ${t}`, t)).join(', ')}`;
        }
        const idx = THEMES.indexOf(next.toLowerCase());
        if (idx === -1) {
          return `<span class="c-red">Tema inválido.</span> Use: ${THEMES.join(', ')}`;
        }
        setTheme(idx);
        return `Tema alterado para <span class="c-bright">${THEMES[idx]}</span>.`;
      },
    },

    crt: {
      desc: 'Ativa/desativa scanlines CRT',
      run(args) {
        const val = (args[0] || '').toLowerCase();
        if (val !== 'on' && val !== 'off') {
          return `CRT está <span class="c-yellow">${crtEnabled ? 'on' : 'off'}</span>. Use: ${cmdButton('crt on')} ou ${cmdButton('crt off')}`;
        }
        setCrt(val === 'on');
        return `Efeito CRT: <span class="c-bright">${val}</span>.`;
      },
    },

    clear: {
      desc: 'Limpa o terminal',
      run() {
        outputEl.innerHTML = '';
        return null;
      },
    },

    cls: {
      desc: 'Alias para clear',
      run() {
        outputEl.innerHTML = '';
        return null;
      },
    },

    echo: {
      desc: 'Imprime texto',
      run(args) {
        return escapeHtml(args.join(' '));
      },
    },

    date: {
      desc: 'Mostra data e hora atual',
      run() {
        return escapeHtml(new Date().toString());
      },
    },

    uname: {
      desc: 'Informações do kernel',
      run() {
        return `Linux ${escapeHtml(DATA.host)} 6.8.0-crt #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`;
      },
    },

    history: {
      desc: 'Mostra histórico de comandos',
      run() {
        if (!history.length) return '<span class="c-dim">(histórico vazio)</span>';
        return history
          .map((item, i) => `<span class="c-dim">${String(i + 1).padStart(4, ' ')}</span>  ${escapeHtml(item)}`)
          .join('\n');
      },
    },

    sudo: {
      desc: 'Executa como superusuário',
      run() {
        return `<span class="c-red">${escapeHtml(DATA.user)} is not in the sudoers file. This incident will be reported.</span>`;
      },
    },
  };

  // -------------------------------------------------------
  // Execução de Comandos & Eventos
  // -------------------------------------------------------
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

  // Submissão do prompt
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = '';
    hintEl.textContent = '';
    executeCommand(val);
  });

  // Atalhos de teclado: Tab, ↑/↓, Ctrl+L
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
      outputEl.innerHTML = '';
    }
  });

  inputEl.addEventListener('input', updateAutocompleteHint);

  // Focar input ao clicar no terminal (sem atrapalhar seleção de texto)
  terminalBodyEl.addEventListener('click', (e) => {
    const targetCmd = e.target.closest('[data-run]');
    if (targetCmd) {
      const cmd = targetCmd.getAttribute('data-run');
      executeCommand(cmd);
      inputEl.focus();
      return;
    }

    if (window.getSelection().toString() === '' && !e.target.closest('a, button')) {
      inputEl.focus();
    }
  });

  // Botões da barra superior e atalhos rápidos
  document.querySelectorAll('.nav-cmd').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      executeCommand(cmd);
      inputEl.focus();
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

  // Relógio no rodapé estilo tmux
  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString('pt-BR', { hour12: false });
  }
  updateClock();
  setInterval(updateClock, 1000);

  // -------------------------------------------------------
  // Inicialização (Banner de boas-vindas)
  // -------------------------------------------------------
  function init() {
    updatePrompt();
    const welcome =
      `<div class="c-dim">Linux ${escapeHtml(DATA.host)} 6.8.0-crt · última sessão: ${escapeHtml(new Date().toLocaleDateString('pt-BR'))}</div>\n` +
      renderNeofetch(true) +
      `\n<div class="c-dim">Dica: digite ${cmdButton('help')} para ver todos os comandos ou clique nos atalhos acima.</div>`;

    appendOutput('', welcome, false);
    inputEl.focus();
  }

  init();
})();
