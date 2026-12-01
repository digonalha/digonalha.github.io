window.Shell = window.Shell || {};

window.Shell.Renderer = (function () {
  'use strict';

  function create(data, utils) {
    const { escapeHtml, cmdButton, makeBar } = utils;

    function renderNeofetch(state, includeBio = true) {
      const infoLines = [
        `<span class="c-user">${escapeHtml(data.user)}</span>@<span class="c-host">${escapeHtml(data.host)}</span>`,
        `<span class="c-dim">-------------------------</span>`,
        `<span class="c-cyan">Role:</span>     ${escapeHtml(data.title)}`,
        `<span class="c-cyan">OS:</span>       ${escapeHtml(data.os)}`,
        `<span class="c-cyan">Shell:</span>    ${escapeHtml(data.shell)}`,
        `<span class="c-cyan">Editor:</span>   ${escapeHtml(data.editor)}`,
        `<span class="c-cyan">Location:</span> ${escapeHtml(data.location)}`,
        `<span class="c-cyan">Theme:</span>    ${escapeHtml(state.getThemeName())} (CRT ${state.isCrtEnabled() ? 'on' : 'off'})`,
      ].join('\n');

      let html =
        `<div class="neofetch-grid">` +
        `<pre class="ascii-art">${escapeHtml(data.asciiArt)}</pre>` +
        `<div class="neofetch-info">${infoLines}</div>` +
        `</div>`;

      if (includeBio) {
        html += `<div class="section-box">${escapeHtml(data.bio)}</div>`;
      }
      return html;
    }

    function renderProjects() {
      const cards = data.projects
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

      return `<div class="c-cyan">~/projects (${data.projects.length} itens):</div>\n${cards}`;
    }

    function renderSkills() {
      const blocks = data.skills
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

    function renderLogs(limit = null) {
      const list = limit ? data.logs.slice(0, limit) : data.logs;
      const items = list
        .map(
          (log) =>
            `<div class="card-item">` +
            `<div><span class="c-yellow">${escapeHtml(log.date)}</span> · ` +
            `${cmdButton(`cat logs/${log.slug}`, log.title)}</div>` +
            `<div class="c-dim">${escapeHtml(log.summary)}</div>` +
            `</div>`
        )
        .join('');

      const header = limit
        ? `<div class="c-cyan">~/logs (últimas ${list.length} notas):</div>`
        : `<div class="c-cyan">~/logs (clique em um título ou use <span class="c-yellow">cat logs/&lt;arquivo&gt;</span>):</div>`;

      const more =
        limit && data.logs.length > limit
          ? `\n<div class="c-dim">... e mais ${data.logs.length - limit}. Veja tudo em ${cmdButton('logs')}.</div>`
          : '';

      return `${header}\n${items}${more}`;
    }

    function renderContact() {
      const c = data.contact;
      const rows = [
        `<span class="c-cyan">Email:</span>    <a class="term-link" href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a>`,
        `<span class="c-cyan">GitHub:</span>   <a class="term-link" href="${escapeHtml(c.github)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.github)}</a>`,
        `<span class="c-cyan">LinkedIn:</span> <a class="term-link" href="${escapeHtml(c.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.linkedin)}</a>`,
        `<span class="c-cyan">Website:</span>  <a class="term-link" href="${escapeHtml(c.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.website)}</a>`,
      ].join('\n');

      return `<div class="section-box">${rows}</div>`;
    }

    return {
      renderNeofetch,
      renderProjects,
      renderSkills,
      renderLogs,
      renderContact,
    };
  }

  return { create };
})();
