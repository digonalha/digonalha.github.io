window.Shell = window.Shell || {};

window.Shell.Commands = (function () {
  'use strict';

  function create(data, utils, renderer, state) {
    const { escapeHtml, cmdButton, resolvePath } = utils;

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
          return renderer.renderNeofetch(state, true);
        },
      },

      about: {
        desc: 'Alias para whoami',
        run() {
          return renderer.renderNeofetch(state, true);
        },
      },

      neofetch: {
        desc: 'Informações do sistema',
        run() {
          return renderer.renderNeofetch(state, false);
        },
      },

      projects: {
        desc: 'Lista projetos',
        run() {
          return renderer.renderProjects();
        },
      },

      skills: {
        desc: 'Mostra habilidades',
        run() {
          return renderer.renderSkills();
        },
      },

      logs: {
        desc: 'Lista notas / blog',
        run() {
          return renderer.renderLogs();
        },
      },

      blog: {
        desc: 'Alias para logs',
        run() {
          return renderer.renderLogs();
        },
      },

      contact: {
        desc: 'Contato e redes',
        run() {
          return renderer.renderContact();
        },
      },

      pwd: {
        desc: 'Mostra o diretório atual',
        run() {
          const cwd = state.getCwd();
          const real = cwd === '~' ? `/home/${data.user}` : `/home/${data.user}/${cwd.slice(2)}`;
          return escapeHtml(real);
        },
      },

      cd: {
        desc: 'Muda de diretório',
        run(args) {
          const target = args[0] || '~';
          const resolved = resolvePath(target, state.getCwd());
          if (!resolved) {
            return `<span class="c-red">bash: cd: ${escapeHtml(target)}: Arquivo ou diretório inexistente</span>`;
          }
          state.setCwd(resolved);
          return '';
        },
      },

      ls: {
        desc: 'Lista conteúdo do diretório',
        run(args) {
          const cwd = state.getCwd();
          const targetDir = args[0] ? resolvePath(args[0], cwd) : cwd;
          if (!targetDir) {
            return `<span class="c-red">ls: não foi possível acessar '${escapeHtml(args[0])}': Diretório inexistente</span>`;
          }

          if (targetDir === '~') {
            return [
              cmdButton('cd projects', 'projects/', 'c-dir'),
              cmdButton('cd logs', 'logs/', 'c-dir'),
              cmdButton('cat README.md', 'README.md'),
              cmdButton('cat skills.conf', 'skills.conf', 'c-cyan'),
              cmdButton('cat contact.txt', 'contact.txt', 'c-cyan'),
            ].join('   ');
          }

          if (targetDir === '~/projects') {
            return data.projects
              .map((p) => cmdButton(`cat projects/${p.slug}`, p.slug, 'c-exec'))
              .join('   ');
          }

          if (targetDir === '~/logs') {
            return data.logs
              .map((l) => cmdButton(`cat logs/${l.slug}`, l.slug, 'c-yellow'))
              .join('\n');
          }
          return '';
        },
      },

      cat: {
        desc: 'Exibe conteúdo de um arquivo',
        run(args) {
          const cwd = state.getCwd();
          const target = args[0];
          if (!target) {
            return `<span class="c-red">uso: cat &lt;arquivo&gt;</span> (ex: ${cmdButton('cat README.md')})`;
          }

          const norm = target.replace(/^\.\//, '');
          if (norm === 'README.md' && cwd === '~') {
            return `<div class="section-box">${escapeHtml(data.bio)}</div>`;
          }
          if (norm === 'skills.conf' && cwd === '~') {
            return renderer.renderSkills();
          }
          if (norm === 'contact.txt' && cwd === '~') {
            return renderer.renderContact();
          }

          const projSlug = norm.startsWith('projects/') ? norm.slice(9) : cwd === '~/projects' ? norm : null;
          if (projSlug) {
            const proj = data.projects.find((p) => p.slug === projSlug);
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
            const log = data.logs.find((l) => l.slug === logSlug);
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
          const themes = state.getThemes();
          const next = args[0];
          if (!next) {
            return `Tema atual: <span class="c-yellow">${state.getThemeName()}</span>. Opções: ${themes.map((t) => cmdButton(`theme ${t}`, t)).join(', ')}`;
          }
          const idx = themes.indexOf(next.toLowerCase());
          if (idx === -1) {
            return `<span class="c-red">Tema inválido.</span> Use: ${themes.join(', ')}`;
          }
          state.setTheme(idx);
          return `Tema alterado para <span class="c-bright">${themes[idx]}</span>.`;
        },
      },

      crt: {
        desc: 'Ativa/desativa scanlines CRT',
        run(args) {
          const val = (args[0] || '').toLowerCase();
          if (val !== 'on' && val !== 'off') {
            return `CRT está <span class="c-yellow">${state.isCrtEnabled() ? 'on' : 'off'}</span>. Use: ${cmdButton('crt on')} ou ${cmdButton('crt off')}`;
          }
          state.setCrt(val === 'on');
          return `Efeito CRT: <span class="c-bright">${val}</span>.`;
        },
      },

      clear: {
        desc: 'Limpa o terminal',
        run() {
          state.clearOutput();
          return null;
        },
      },

      cls: {
        desc: 'Alias para clear',
        run() {
          state.clearOutput();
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
          return `Linux ${escapeHtml(data.host)} 6.8.0-crt #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`;
        },
      },

      history: {
        desc: 'Mostra histórico de comandos',
        run() {
          const hist = state.getHistory();
          if (!hist.length) return '<span class="c-dim">(histórico vazio)</span>';
          return hist
            .map((item, i) => `<span class="c-dim">${String(i + 1).padStart(4, ' ')}</span>  ${escapeHtml(item)}`)
            .join('\n');
        },
      },

      sudo: {
        desc: 'Executa como superusuário',
        run() {
          return `<span class="c-red">${escapeHtml(data.user)} is not in the sudoers file. This incident will be reported.</span>`;
        },
      },
    };

    return COMMANDS;
  }

  return { create };
})();
