window.SITE_DATA = {
  user: 'digonalha',
  host: 'github',
  title: 'Senior SWE',
  location: 'RJ, Brasil',
  shell: 'bash 5.2',
  os: 'Ubuntu 26.04 LTS',
  editor: 'VS Code',

  asciiArt: [
    '     _ _                   _ _           ',
    '  __| (_) __ _  ___  _ __ | | |__   __ _ ',
    ' / _` | |/ _` |/ _ \\| \'_ \\| | \'_ \\ / _` |',
    '| (_| | | (_| | (_) | | | | | | | | (_| |',
    ' \\__,_|_|\\__, |\\___/|_| |_|_|_| |_|\\__,_|',
    '         |___/                           ',
  ].join('\n'),

  // ABOUT
  bio: [
    'E aí! Sou o Rodrigo (digonalha), Senior SWE focado em .NET (C#).',
    'Também curto Python, Go, automação, bots e ferramentas de terminal.',
    '',
    'Por aqui você encontra alguns dos meus projetos públicos no GitHub,',
    'minha stack, anotações e formas de contato.',
  ].join('\n'),

  // PROJECTS
  projects: [
    {
      slug: 'TheBestFileUploader',
      name: 'TheBestFileUploader',
      description: 'Projeto recente em C# / .NET para upload de arquivos.',
      tech: ['C#', '.NET'],
      repo: 'https://github.com/digonalha/TheBestFileUploader',
      demo: null,
      status: 'ativo',
    },
    {
      slug: 'spotify-music-downloader',
      name: 'spotify-music-downloader',
      description: 'App Python que baixa músicas de playlists do Spotify via YouTube Music usando yt-dlp.',
      tech: ['Python', 'yt-dlp', 'Spotify', 'YouTube Music'],
      repo: 'https://github.com/digonalha/spotify-music-downloader',
      demo: null,
      status: 'público',
    },
    {
      slug: 'telegrambot',
      name: 'telegrambot',
      description: 'Bot para Telegram com SQLAlchemy + Postgres, Flask e BeautifulSoup para monitorar promoções e rastrear encomendas dos Correios.',
      tech: ['Python', 'Flask', 'SQLAlchemy', 'Postgres', 'BeautifulSoup'],
      repo: 'https://github.com/digonalha/telegrambot',
      demo: 'https://t.me/taxadorbot',
      status: '1 star',
    },
    {
      slug: 'continuous_deploy',
      name: 'continuous_deploy',
      description: 'Script em Python para rodar via cronjob, monitorar atualizações via Git e subir a nova versão com docker-compose.',
      tech: ['Python', 'Docker Compose', 'Git', 'Linux'],
      repo: 'https://github.com/digonalha/continuous_deploy',
      demo: null,
      status: 'público',
    },
    {
      slug: 'golang-keyword-api',
      name: 'golang-keyword-api',
      description: 'API de palavras-chave escrita em Go.',
      tech: ['Go'],
      repo: 'https://github.com/digonalha/golang-keyword-api',
      demo: null,
      status: 'público',
    },
    {
      slug: 'tibia-autoloot',
      name: 'tibia-autoloot',
      description: 'Bot de autoloot para Linux (shift + right click rápido ao redor do personagem).',
      tech: ['Python', 'Linux', 'Automação'],
      repo: 'https://github.com/digonalha/tibia-autoloot',
      demo: null,
      status: '4 stars',
    },
    {
      slug: 'tibia-runemaker',
      name: 'tibia-runemaker',
      description: 'Bot de runas e flechas para Tibia em Linux.',
      tech: ['Python', 'Linux', 'Automação'],
      repo: 'https://github.com/digonalha/tibia-runemaker',
      demo: null,
      status: '2 stars',
    },
  ],

  // STACK
  skills: [
    { category: 'Linguagens', items: [
      { name: 'C# / .NET', level: 95 },
      { name: 'Python', level: 90 },
      { name: 'JavaScript', level: 80 },
      { name: 'Go', level: 65 },
    ]},
    { category: 'Frameworks & Dados', items: [
      { name: 'ASP.NET Core', level: 90 },
      { name: 'Flask / SQLAlchemy', level: 85 },
      { name: 'Node.js / Express', level: 75 },
      { name: 'React / React Native', level: 75 },
      { name: 'PostgreSQL / RabbitMQ', level: 80 },
    ]},
    { category: 'Infra & Automação', items: [
      { name: 'Linux / Bash', level: 85 },
      { name: 'Docker / Compose', level: 80 },
      { name: 'Selenium / BS4', level: 85 },
      { name: 'Git / GitHub', level: 85 },
    ]},
  ],

  // NEWS
  logs: [
    {
      slug: '2026-11-30-bem-vindo.md',
      date: '2026-11-30',
      title: 'Subindo meu GitHub Page com cara de shell Linux',
      summary: 'Por que escolhi um terminal interativo em HTML/CSS/JS puro.',
      content: [
        '# Subindo meu GitHub Page com cara de shell Linux',
        '',
        'Queria uma página pessoal leve, sem dependências pesadas de build,',
        'que rodasse direto no GitHub Pages e tivesse uma cara de terminal Linux interativo.',
        '',
        'Principais escolhas:',
        '  - Zero frameworks: apenas HTML, CSS e JavaScript puro.',
        '  - Navegável tanto pelo teclado (Tab, ↑↓, Ctrl+L) quanto por cliques.',
        '  - Fácil de atualizar editando apenas o arquivo `data.js`.',
      ].join('\n'),
    },
  ],

  // CONTACT
  contact: {
    email: 'digonalha@gmail.com',
    github: 'https://github.com/digonalha',
    linkedin: 'https://linkedin.com/in/rodrigof1993',
    website: 'https://digonalha.github.io',
  },
};
