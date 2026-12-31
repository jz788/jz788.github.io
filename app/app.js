/* JZ Hub — telas do app. As contas, a fila e as chaves ficam no motor; aqui só rascunhos e a sessão. */
(() => {
  'use strict';
  const KEY = 'jzhub.v1';
  const MOTOR = 'https://jzhub-motor.joaope788.workers.dev';
  const ORDER = ['facebook', 'instagram', 'tiktok', 'youtube'];
  const NETS = {
    facebook: { n: 'Facebook', c: 'fb', req: ['Precisa ser uma Página do Facebook. Perfis pessoais e grupos não funcionam.', 'O vídeo precisa ter de 3 a 90 segundos.'] },
    instagram: { n: 'Instagram', c: 'ig', req: ['Requer um perfil do Instagram comercial ou de criador de conteúdo.'] },
    tiktok: { n: 'TikTok', c: 'tt', req: ['Entre com a conta do TikTok que vai receber os vídeos.', 'Até o TikTok aprovar a auditoria do JZ Hub, os vídeos saem como "Só eu".'] },
    youtube: { n: 'YouTube', c: 'yt', req: ['Você precisa ter um canal no YouTube. Entre com a conta do Google dona do canal.'] }
  };
  const PRIV = [['PUBLIC_TO_EVERYONE', 'Todos'], ['MUTUAL_FOLLOW_FRIENDS', 'Amigos'], ['FOLLOWER_OF_CREATOR', 'Seguidores'], ['SELF_ONLY', 'Só eu']];
  const ST = { fila: 'na fila', enviando: 'enviando', processando: 'processando na rede', publicado: 'publicado', erro: 'erro', programado: 'agendado', rascunho: 'rascunho' };

  /* ---------- ícones ---------- */
  const P = {
    home: '<path d="M2 7.5 8 2.5l6 5V14H2z"/>', posts: '<rect x="2" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2" y="9" width="4.5" height="4.5" rx="1"/><path d="M9 4.7h5M9 11.3h5"/>',
    cal: '<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/>', chart: '<path d="M3 13V8M8 13V3M13 13V6"/>',
    list: '<path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01"/>', gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M12.4 3.6 11 5M5 11l-1.4 1.4"/>',
    plus: '<path d="M8 3v10M3 8h10"/>', down: '<path d="m4 6 4 4 4-4"/>', left: '<path d="M10 3 5 8l5 5"/>', right: '<path d="m6 3 5 5-5 5"/>', back: '<path d="M13 8H3M7 4 3 8l4 4"/>', x: '<path d="m4 4 8 8M12 4l-8 8"/>',
    dots: '<path d="M8 3.5h.01M8 8h.01M8 12.5h.01"/>', check: '<path d="m3 8.5 3.2 3L13 5"/>', eye: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/>',
    heart: '<path d="M8 13.5S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.5-6 7.5z"/>', msg: '<path d="M2.5 3h11v8H7l-3 2.5V11H2.5z"/>', pulse: '<path d="M1.5 8.5H4L6 3l3.5 10L11.5 8h3"/>',
    draft: '<path d="M9 2H4v12h8V7M8 9l5.5-5.5 1 1L9 10H8z"/>', send: '<path d="M14 2 2 7l4.5 2L9 14z"/>', out: '<path d="M6 2.5H3v11h3M10 5l3 3-3 3M13 8H6"/>', user: '<circle cx="8" cy="5.5" r="2.7"/><path d="M2.8 14c.6-3 2.7-4.3 5.2-4.3s4.6 1.3 5.2 4.3"/>',
    video: '<rect x="1.8" y="4" width="8.7" height="8" rx="1.5"/><path d="m10.5 7 3.7-2v6l-3.7-2z"/>', bolt: '<path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z"/>', link: '<path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5"/>', moon: '<path d="M13 9.5A5.5 5.5 0 0 1 6.5 3 5.5 5.5 0 1 0 13 9.5z"/>', sun: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5V3M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/>', trash: '<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 9h5.8l.6-9"/>'
  };
  const ic = (k, s = 16) => `<svg class="ico" viewBox="0 0 16 16" width="${s}" height="${s}" style="width:${s}px;height:${s}px;flex:0 0 ${s}px" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
  const GL = {
    facebook: '<text x="12" y="19" text-anchor="middle" font-size="19" font-weight="800" font-family="Arial,sans-serif" fill="#fff">f</text>',
    instagram: '<g fill="none" stroke="#fff" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/></g><circle cx="16.6" cy="7.4" r="1.1" fill="#fff"/>',
    tiktok: '<text x="12" y="19" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">♪</text>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="#ff0033"/><path d="M10 9v6l5-3z" fill="#fff"/>'
  };
  const tile = (net, s) => `<span class="tile ${NETS[net].c}" style="width:${s}px;height:${s}px;border-radius:${Math.round(s / 4.2)}px"><svg viewBox="0 0 24 24" width="${Math.round(s * .62)}" height="${Math.round(s * .62)}" aria-hidden="true">${GL[net]}</svg></span>`;

  /* ---------- estado ---------- */
  const S = load();
  let engineOnline = false, igMode = 'meta', lastErr = '', loginErr = '', igPend = false, lastSig = '', openAcc = '';
  let postTab = 'publicado', postView = 'lista', filterAcc = '', calMode = 'semana', calRef = new Date(), insDays = 30, cfgTab = 'conta', thumbsLoaded = false, metricsAt = 0;
  const view = document.getElementById('view'), layer = document.getElementById('layer');
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || !Array.isArray(s.accounts)) s = { accounts: [], posts: [] };
    s.api = s.api || MOTOR; s.apiKey = s.apiKey || ''; s.posts = s.posts || []; s.thumbs = s.thumbs || {}; s.metrics = s.metrics || {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const $ = (q, el) => (el || document).querySelector(q);
  const num = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + ' mil' : String(n || 0);
  const hm = d => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const acc = id => S.accounts.find(a => a.id === id);
  const socials = () => S.accounts.filter(a => NETS[a.net]);
  const driveAcc = () => S.accounts.find(a => a.net === 'drive');
  function toast(m) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
  function avatar(a, s = 28) {
    return `<span class="av" style="width:${s}px;height:${s}px">${a.avatar ? `<img src="${esc(a.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : esc((a.handle || a.name || '?').replace('@', '').charAt(0).toUpperCase())}${NETS[a.net] ? `<span class="badge">${tile(a.net, Math.max(13, Math.round(s * .46)))}</span>` : ''}</span>`;
  }
  const postAt = p => { const at = Object.values(p.jobs || {}).map(j => j.at).filter(Boolean).sort()[0]; return new Date(p.status === 'publicado' ? (at || p.when || p.created) : (p.when || p.created)); };
  const isQueue = p => ['programado', 'enviando', 'processando'].includes(p.status);
  const inTab = (p, t) => t === 'programado' ? isQueue(p) : p.status === t;
  const byAcc = p => !filterAcc || (p.accounts || []).includes(filterAcc);
  function mt(p, only) {
    const r = { views: 0, reach: 0, likes: 0, comments: 0, shares: 0, saves: 0, has: false };
    Object.entries(S.metrics[p.id] || {}).forEach(([aid, v]) => { if (only && aid !== only) return; r.has = true; Object.keys(r).forEach(k => { if (k !== 'has') r[k] += v[k] || 0; }); });
    return r;
  }
  const eng = m => m.likes + m.comments + m.shares + m.saves;
  function niceErr(e) {
    e = String(e || '');
    if (/network connection lost|failed to fetch|load failed|conexão de rede/i.test(e)) return 'A conexão caiu durante o envio. Toque em "Tentar de novo".';
    if (/timed? ?out/i.test(e)) return 'A rede demorou para responder. Toque em "Tentar de novo".';
    if (/\(190\)|access token|session has expired|invalid_grant|Token has been expired/i.test(e)) return 'O acesso dessa conta venceu. Conecte a conta de novo em Conexões. (' + e.slice(0, 120) + ')';
    return e;
  }

  /* ---------- motor ---------- */
  async function api(path, opt = {}) {
    const r = await fetch(S.api.replace(/\/$/, '') + path, { ...opt, headers: { 'Content-Type': 'application/json', ...(S.apiKey ? { Authorization: 'Bearer ' + S.apiKey } : {}) } });
    const t = await r.text(); let d = null; try { d = JSON.parse(t); } catch (e) {}
    if (r.status === 401 && S.apiKey && path !== '/logout') { S.apiKey = ''; save(); loginErr = 'Sua sessão venceu. Entre de novo.'; setTimeout(render, 0); }
    if (!r.ok) throw new Error((d && d.erro) || 'O motor respondeu com erro ' + r.status);
    return d;
  }
  async function sync() {
    if (!S.apiKey) return;
    try {
      const h = await api('/health'); igMode = h.instagram || 'meta';
      const [a, p] = await Promise.all([api('/accounts'), api('/posts')]);
      engineOnline = true;
      if (Array.isArray(a)) S.accounts = a;
      if (Array.isArray(p)) S.posts = p.concat(S.posts.filter(x => x.status === 'rascunho' && !p.some(y => y.id === x.id)));
      if (!thumbsLoaded) { thumbsLoaded = true; api('/thumbs').then(t => { S.thumbs = { ...t, ...pickDraftThumbs() }; save(); refresh(); }).catch(() => { thumbsLoaded = false; }); }
      if (Date.now() - metricsAt > 600e3 && S.posts.some(x => x.status === 'publicado')) { metricsAt = Date.now(); api('/metrics', { method: 'POST' }).then(m => { if (m && m.m) { S.metrics = m.m; save(); refresh(); } }).catch(() => {}); }
      save();
    } catch (e) { engineOnline = false; }
    refresh();
  }
  const pickDraftThumbs = () => Object.fromEntries(S.posts.filter(p => p.status === 'rascunho' && S.thumbs[p.id]).map(p => [p.id, S.thumbs[p.id]]));
  // Só redesenha quando algo mudou e quando você não está digitando.
  function refresh() {
    const sig = JSON.stringify([S.accounts, S.posts, S.metrics, engineOnline, igMode, Object.keys(S.thumbs).length, S.apiKey]);
    if (sig === lastSig) return;
    const f = document.activeElement;
    if (f && view.contains(f) && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) return;
    lastSig = sig; render();
  }

  /* ---------- barra lateral ---------- */
  const cur = () => (location.hash || '#inicio').slice(1).split('?')[0] || 'inicio';
  const count = (aid, t) => S.posts.filter(p => (p.accounts || []).includes(aid) && inTab(p, t)).length;
  function renderSide() {
    $('#sideConns').innerHTML = socials().map(a => `<div class="conn${openAcc === a.id ? ' open' : ''}"><div class="conn-r">${avatar(a)}<span class="nm">${esc(a.handle || a.name)}</span><button data-newfor="${a.id}" aria-label="Criar post para ${esc(a.handle)}">${ic('plus', 14)}</button><button data-openacc="${a.id}" aria-expanded="${openAcc === a.id}" aria-label="Ver posts de ${esc(a.handle)}">${ic('down', 14)}</button></div>${openAcc === a.id ? `<div class="conn-x">${[['publicado', 'Publicados'], ['programado', 'Na fila'], ['rascunho', 'Rascunhos']].map(t => `<button data-acctab="${a.id}|${t[0]}"><span>${t[1]}</span><span>${count(a.id, t[0])}</span></button>`).join('')}</div>` : ''}</div>`).join('')
      || '<button class="empty-side" data-act="newconn">Nenhuma conta conectada. Toque aqui para conectar.</button>';
    $('#engine').innerHTML = `<b style="background:${engineOnline ? 'var(--ok)' : '#555'}"></b>${engineOnline ? 'Motor ligado · contas sem limite' : 'Motor desligado'}`;
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === cur()));
  }

  /* ---------- telas ---------- */
  function render() {
    if (!S.apiKey) { document.body.classList.add('nolog'); return renderLogin(); }
    document.body.classList.remove('nolog');
    renderSide();
    const banner = lastErr && cur() === 'conexoes' ? `<div class="warnbox err"><span><b>Não conectou:</b> ${esc(lastErr)}</span><button class="btn" data-act="clearerr">Fechar</button></div>` : '';
    view.innerHTML = banner + ({ inicio: vHome, posts: vPosts, calendario: vCal, insights: vInsights, conexoes: vConns, config: vConfig }[cur()] || vHome)();
  }
  function head(icon, title, sub, right, act = ['create', 'Criar post']) { return `<div class="head"><div class="hl"><span class="hicon">${ic(icon, 17)}</span><div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div></div><div class="hr">${right || ''}<button class="btn sq" data-act="${act[0]}" aria-label="${act[1]}">${ic('plus')}</button></div></div>`; }
  const fbar = x => x ? `<div class="fbar">${x}</div>` : '';
  const empty = (icon, t, s, btn = '<button class="btn pri" data-act="create">' + ic('plus', 14) + ' Novo post</button>') => `<div class="empty"><div class="eico">${ic(icon, 20)}</div><b>${t}</b><div class="mut">${s}</div>${btn}</div>`;
  const accSelect = () => socials().length > 1 ? `<label class="sel"><span class="vh">Filtrar por conta</span><select data-chg="filter"><option value="">Todas as contas</option>${socials().map(a => `<option value="${a.id}"${filterAcc === a.id ? ' selected' : ''}>${esc(a.handle)} · ${NETS[a.net].n}</option>`).join('')}</select></label>` : '';
  const viewSeg = () => `<div class="seg ics"><button class="${postView === 'lista' && cur() !== 'calendario' ? 'on' : ''}" data-go="posts" aria-label="Lista">${ic('list')}</button><button class="${cur() === 'calendario' ? 'on' : ''}" data-go="calendario" aria-label="Calendário">${ic('cal')}</button></div>`;
  const thumb = (p, w = 54) => { const t = S.thumbs[p.id]; return t && /^data:image\//.test(t) ? `<img class="th" style="width:${w}px;height:${Math.round(w * 1.2)}px" src="${esc(t)}" alt="">` : ''; };

  function renderLogin() {
    view.innerHTML = `<div class="login rise"><img src="/icone.png" width="64" height="64" alt="Ícone do JZ Hub" style="border-radius:15px;border:1px solid #3A3A3A;display:block"><div class="lg-logo">JZ<span>Hub</span><i></i></div><h1>Boas-vindas ao JZ Hub</h1><p class="mut">Entre com a sua conta do Google</p>${loginErr ? `<div class="warnbox">${esc(loginErr)}</div>` : ''}<button class="btn pri block" data-act="login">Continuar com Google</button><p class="small mut">Só a conta dona do JZ Hub consegue entrar.</p></div>`;
  }

  function mini(p) {
    const as = (p.accounts || []).map(acc).filter(Boolean), m = mt(p), d = postAt(p);
    return `<button class="mini" data-post="${esc(p.id)}">${as[0] ? avatar(as[0], 30) : ''}<span class="t"><span class="l1"><b>${esc(as.length > 1 ? as[0].handle + ' +' + (as.length - 1) : (as[0] || {}).handle || 'Sem conta')}</b><span class="mut">${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} ${isQueue(p) ? hm(d) : ''}</span></span><span class="cp">${esc(p.caption || (p.video && p.video.name) || 'Sem legenda')}</span>${p.status === 'publicado' ? `<span class="mm">${ic('eye', 13)}${num(m.views)} ${ic('heart', 13)}${num(m.likes)} ${ic('msg', 13)}${num(m.comments)}</span>` : `<span class="mm">${esc(ST[p.status] || p.status)}</span>`}</span></button>`;
  }
  function vHome() {
    const d = new Date(), h = d.getHours(), hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const pubs = S.posts.filter(p => p.status === 'publicado').sort((a, b) => postAt(b) - postAt(a));
    const wk = pubs.filter(p => Date.now() - postAt(p) < 7 * 864e5), pw = pubs.filter(p => { const x = Date.now() - postAt(p); return x >= 7 * 864e5 && x < 14 * 864e5; });
    const sum = (l, f) => l.reduce((s, p) => s + f(mt(p)), 0);
    const q = S.posts.filter(isQueue).sort((a, b) => postAt(a) - postAt(b)), er = S.posts.filter(p => p.status === 'erro'), dr = S.posts.filter(p => p.status === 'rascunho').length, n = socials().length;
    const st = (l, now, was) => { const df = now - was; return `<div class="box stat"><div class="small mut">${l}</div><div class="v">${num(now)} <span class="df ${df > 0 ? 'up' : ''}">${df > 0 ? '+' + num(df) : df < 0 ? '-' + num(-df) : 'sem mudança'}</span></div></div>`; };
    return head(h >= 6 && h < 18 ? 'sun' : 'moon', hi + ', João', d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })) +
      `<div class="row3"><button data-go="posts"><span class="ring">${wk.length}</span><span><span class="lbl">Posts da semana</span><span class="small mut">${wk.length ? 'Semana garantida' : 'Publique um para começar'}</span></span></button><button data-go="conexoes"><span class="ring">${n}</span><span><span class="lbl">Canais</span><span class="small mut">${n ? 'Conectados · adicionar' : 'Conectar a primeira conta'}</span></span></button><button data-drafts><span class="ring">${dr}</span><span><span class="lbl">Rascunhos</span><span class="small mut">${dr ? 'Esperando você' : 'Nada pendente'}</span></span></button></div>` +
      (er.length ? `<section><div class="ttl er">Com erro · ${er.length}<button data-errs>Ver todos</button></div><div class="stack">${er.slice(-3).reverse().map(card).join('')}</div></section>` : '') +
      `<section><div class="ttl">Esta semana</div><div class="grid3">${st('Posts', wk.length, pw.length)}${st('Visualizações', sum(wk, m => m.views), sum(pw, m => m.views))}${st('Engajamento', sum(wk, eng), sum(pw, eng))}</div></section>` +
      `<div class="two"><section><div class="ttl">A seguir · ${q.length} na fila</div>${q.length ? `<div class="stack">${q.slice(0, 5).map(mini).join('')}</div>` : `<div class="box">${empty('cal', 'Nenhum post agendado', 'Agende um post e ele aparece aqui.')}</div>`}</section>` +
      `<section><div class="ttl">Publicados recentemente<button data-go="posts">Ver todos</button></div>${pubs.length ? `<div class="stack">${pubs.slice(0, 5).map(mini).join('')}</div>` : `<div class="box">${empty('send', 'Nada publicado ainda', 'Seus posts publicados aparecem aqui.', '')}</div>`}</section></div>` +
      `<section><div class="ttl">Atalhos</div><div class="short">${[['data-act="create"', 'plus', 'Criar um post', 'legenda, mídia, agendamento'], ['data-go="calendario"', 'cal', 'Calendário', 'o que está agendado'], ['data-drafts', 'draft', 'Rascunhos', 'termine depois'], ['data-act="newconn"', 'link', 'Nova conexão', 'contas sem limite']].map(x => `<button ${x[0]}>${ic(x[1], 18)}<span><b>${x[2]}</b><br><span class="small mut">${x[3]}</span></span></button>`).join('')}</div></section>`;
  }

  /* cartão completo de um post */
  function card(p) {
    const as = (p.accounts || []).map(acc).filter(Boolean), m = mt(p), d = postAt(p);
    const jobs = Object.entries(p.jobs || {}).map(([k, j]) => {
      const a = acc(k), pct = j.status === 'enviando' && j.up && j.up.size ? ' ' + Math.floor(j.up.off / j.up.size * 100) + '%' : '';
      return `<div class="job ${j.status === 'erro' ? 'bad' : ''}">${a ? avatar(a, 22) : ''}<span class="jt">${esc(a ? a.handle : 'Conta desconectada')}<span class="mut"> · ${esc(ST[j.status] || j.status)}${pct}</span>${j.error ? `<br><span class="je">${esc(niceErr(j.error))}</span>` : ''}</span>${j.link && /^https:\/\//.test(j.link) ? `<a class="btn sm" href="${esc(j.link)}" target="_blank" rel="noopener">${ic('link', 13)} Ver post</a>` : ''}</div>`;
    }).join('');
    const mets = p.status === 'publicado' ? `<div class="mets"><span>${ic('heart', 13)} Reações<b>${num(m.likes)}</b></span><span>${ic('msg', 13)} Comentários<b>${num(m.comments)}</b></span><span>${ic('pulse', 13)} Tx. engaj.<b>${m.views ? (eng(m) / m.views * 100).toFixed(1).replace('.', ',') + '%' : '0%'}</b></span><span>${ic('eye', 13)} Views<b>${num(m.views)}</b></span></div>` : '';
    return `<article class="card box"><div class="ch"><span class="avs">${as.slice(0, 4).map(a => avatar(a, 30)).join('')}</span><span class="ct"><b>${esc(as.length ? as.map(a => a.handle).slice(0, 2).join(', ') + (as.length > 2 ? ' +' + (as.length - 2) : '') : 'Sem conta')}</b><span class="small mut">${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${hm(d)}</span></span><span class="pill ${{ publicado: 'ok', erro: 'err', enviando: 'warn' }[p.status] || ''}">${esc(ST[p.status] || p.status)}</span></div>` +
      `<div class="cb"><div class="cp2">${esc(p.caption || (p.video && p.video.name) || 'Sem legenda')}</div>${thumb(p)}</div>${jobs ? `<div class="jobs">${jobs}</div>` : ''}${mets}` +
      `<div class="cf">${p.status === 'erro' ? `<button class="btn sm pri" data-retry="${esc(p.id)}">Tentar de novo</button>` : ''}${p.status === 'rascunho' ? `<button class="btn sm" data-edit="${esc(p.id)}">Editar</button>` : ''}${p.status !== 'enviando' ? `<button class="btn sm" data-del="${esc(p.id)}">${ic('trash', 13)} <span>${p.status === 'publicado' ? 'Tirar da lista' : 'Excluir'}</span></button>` : ''}</div></article>`;
  }
  function vPosts() {
    const tabs = [['publicado', 'Publicados'], ['programado', 'Fila'], ['rascunho', 'Rascunhos'], ['erro', 'Erros']];
    const base = S.posts.filter(byAcc), asc = postTab === 'programado';
    const list = base.filter(p => inTab(p, postTab)).sort((a, b) => asc ? postAt(a) - postAt(b) : postAt(b) - postAt(a));
    let out = '', day = '';
    list.slice(0, 80).forEach(p => { const d = postAt(p), k = d.toDateString(); if (k !== day) { day = k; out += `<h2 class="day">${d.toLocaleDateString('pt-BR', { weekday: 'long' })}, <span class="mut">${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</span></h2>`; } out += `<div class="hr-l">${hm(d)}</div>` + card(p); });
    const E = { publicado: ['send', 'Nenhum post publicado', 'Publique um vídeo e ele aparece aqui.'], programado: ['cal', 'Nenhum post agendado', 'Agende alguns posts e eles aparecem aqui.'], rascunho: ['draft', 'Nenhum rascunho', 'Salve um post como rascunho e ele aparece aqui.'], erro: ['check', 'Nenhum erro', 'Tudo certo com os seus envios.'] }[postTab];
    return head('posts', 'Publicar', '', viewSeg()) +
      `<div class="tabs" role="tablist">${tabs.map(t => { const n = base.filter(p => inTab(p, t[0])).length; return t[0] === 'erro' && !n && postTab !== 'erro' ? '' : `<button role="tab" aria-selected="${postTab === t[0]}" class="${postTab === t[0] ? 'on' : ''}" data-pt="${t[0]}">${t[1]} <span class="n">${n}</span></button>`; }).join('')}</div>` + fbar(accSelect()) +
      (list.length ? `<div class="feed">${out}</div><button class="btn sm csv" data-act="csv">Exportar CSV</button>` : empty(E[0], E[1], E[2]));
  }

  /* calendário */
  const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  function vCal() {
    const all = S.posts.filter(p => p.status !== 'rascunho' && byAcc(p)), today = new Date().toDateString(), week = calMode === 'semana';
    const chip = p => { const a = acc((p.accounts || [])[0]); return `<button class="chip ${p.status === 'erro' ? 'bad' : ''}" data-post="${esc(p.id)}" title="${esc(hm(postAt(p)) + ' · ' + (p.caption || 'post'))}">${a ? avatar(a, 22) : ''}${thumb(p, 18)}<span class="cx">${hm(postAt(p))}</span></button>`; };
    let label, body;
    if (week) {
      const s = add(day0(calRef), -calRef.getDay()), e = add(s, 6), ds = [...Array(7)].map((_, i) => add(s, i));
      label = `${s.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      body = `<div class="cal"><div class="h c0"></div>${ds.map(d => `<div class="h${d.toDateString() === today ? ' td' : ''}">${d.toLocaleDateString('pt-BR', { weekday: 'short' })}<b>${d.getDate()}</b></div>`).join('')}` +
        [...Array(24)].map((_, h) => `<div class="c0">${String(h).padStart(2, '0')}h</div>${ds.map(d => { const ps = all.filter(p => { const w = postAt(p); return w.toDateString() === d.toDateString() && w.getHours() === h; }); return `<div class="c${d.toDateString() === today ? ' td' : ''}" data-slot="${new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).getTime()}">${ps.map(chip).join('')}</div>`; }).join('')}`).join('') + '</div>';
    } else {
      const f = new Date(calRef.getFullYear(), calRef.getMonth(), 1), s = add(f, -f.getDay()), ds = [...Array(42)].map((_, i) => add(s, i));
      label = f.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      body = `<div class="cal mes">${ds.slice(0, 7).map(d => `<div class="h">${d.toLocaleDateString('pt-BR', { weekday: 'short' })}</div>`).join('')}${ds.map(d => { const ps = all.filter(p => postAt(p).toDateString() === d.toDateString()); return `<div class="c${d.toDateString() === today ? ' td' : ''}${d.getMonth() !== f.getMonth() ? ' off' : ''}" data-slot="${new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18).getTime()}"><b>${d.getDate()}</b>${ps.slice(0, 3).map(chip).join('')}${ps.length > 3 ? `<span class="small mut">+${ps.length - 3}</span>` : ''}</div>`; }).join('')}</div>`;
    }
    return head('cal', 'Calendário', '', viewSeg()) + `<div class="calbar"><div class="cbl"><button class="btn sq" data-cal="-1" aria-label="Anterior">${ic('left')}</button><button class="btn sq" data-cal="1" aria-label="Próximo">${ic('right')}</button><b>${label}</b></div><div class="cbl"><label class="sel"><span class="vh">Período</span><select data-chg="calmode"><option value="semana"${week ? ' selected' : ''}>Semana</option><option value="mes"${week ? '' : ' selected'}>Mês</option></select></label><button class="btn" data-cal="0">Hoje</button>${accSelect()}</div></div>${body}`;
  }

  function vInsights() {
    const from = Date.now() - insDays * 864e5, pubs = S.posts.filter(p => p.status === 'publicado' && byAcc(p) && postAt(p) >= from), t = { views: 0, reach: 0, likes: 0, comments: 0, shares: 0, saves: 0 };
    pubs.forEach(p => { const m = mt(p, filterAcc); Object.keys(t).forEach(k => { t[k] += m[k]; }); });
    const top = pubs.filter(p => mt(p).views).sort((a, b) => mt(b).views - mt(a).views).slice(0, 5);
    return head('chart', 'Insights') + fbar(`<label class="sel"><span class="vh">Período</span><select data-chg="insdays">${[7, 30, 90].map(n => `<option value="${n}"${insDays === n ? ' selected' : ''}>${n} dias</option>`).join('')}</select></label>` + accSelect()) +
      `<section><div class="ttl">Resumo</div><div class="grid4">${[['Posts', pubs.length], ['Visualizações', num(t.views)], ['Alcance', num(t.reach)], ['Taxa de engajamento', t.views ? (eng(t) / t.views * 100).toFixed(1).replace('.', ',') + '%' : '0%'], ['Reações', num(t.likes)], ['Comentários', num(t.comments)], ['Compartilhamentos', num(t.shares)], ['Salvamentos', num(t.saves)]].map(x => `<div class="box stat"><div class="small mut">${x[0]}</div><div class="v">${x[1]}</div></div>`).join('')}</div></section>` +
      (top.length ? `<section><div class="ttl">Mais vistos</div><div class="stack">${top.map(mini).join('')}</div></section>` : '') +
      '<p class="note">Conta os posts feitos pelo JZ Hub no YouTube, Instagram e Facebook, com atualização a cada 10 minutos. O TikTok ainda não envia métricas para cá.</p>';
  }

  function vConns() {
    const n = socials().length;
    return head('link', 'Conexões', n + (n === 1 ? ' conta conectada' : ' contas conectadas') + ' · sem limite', '', ['newconn', 'Nova conexão']) +
      (igPend ? '<div class="box pad"><b>Acesso da Meta liberado. Agora informe as contas do Instagram</b><span class="note">Cole o ID de cada conta, um por linha.</span><label class="field"><span class="vh">IDs do Instagram</span><textarea id="igids" rows="3" placeholder="17841400000000000"></textarea></label><button class="btn pri" data-act="igadd">Adicionar contas</button></div>' : '') +
      `<div class="cards"><button class="addc" data-act="newconn"><span class="hicon">${ic('plus')}</span>Adicionar conexão</button>${socials().map(a => `<div class="box ac"><div class="ch">${avatar(a, 36)}<span class="ct"><b>${esc(a.handle || a.name)}</b><span class="small mut">${NETS[a.net].n}${a.name && a.name !== a.handle ? ' · ' + esc(a.name) : ''}</span></span><button class="btn sq" data-menu="${a.id}" aria-label="Opções de ${esc(a.handle)}">${ic('dots')}</button></div><div class="acs">${[['publicado', 'send', 'Publicados'], ['programado', 'cal', 'Na fila'], ['rascunho', 'draft', 'Rascunhos']].map(t => `<button data-acctab="${a.id}|${t[0]}"><span class="small mut">${ic(t[1], 13)} ${t[2]}</span><b>${count(a.id, t[0])}</b></button>`).join('')}</div></div>`).join('')}</div>`;
  }

  function vConfig() {
    const d = driveAcc(), T = [['conta', 'user', 'Conta'], ['videos', 'video', 'Vídeos'], ['motor', 'bolt', 'Motor']];
    const row = (t, s, b) => `<div class="crow"><div><b>${t}</b><div class="small mut">${s}</div></div>${b || ''}</div>`;
    const body = {
      conta: `<h2>Conta</h2>${row('João', d ? esc(d.handle) : 'Conta dona do JZ Hub')}<h3>Método de login</h3>${row('Google', 'O mesmo login vale no computador e no celular.', '<span class="pill ok">Conectado</span>')}<h3>Sessão</h3>${row('Sair', 'Sai da sua conta neste aparelho.', '<button class="btn" data-act="logout">Sair</button>')}`,
      videos: `<h2>Vídeos</h2><p class="note">O vídeo que você escolhe ao criar um post sobe para o seu Google Drive, sem compressão. Na hora de postar, o motor pega o original de lá.</p>${d ? row('Google Drive', esc(d.handle), `<span class="bts"><button class="btn" data-drive>Reconectar</button><button class="btn" data-menu="${d.id}" aria-label="Opções do Drive">${ic('dots')}</button></span>`) : row('Google Drive', 'Não conectado. Sem ele não dá para enviar vídeos.', '<button class="btn pri" data-drive>Conectar</button>')}`,
      motor: `<h2>Motor</h2><p class="note">Você só mexe aqui se trocar o endereço ou a chave do motor. Entrando com o Google, não precisa preencher nada.</p><label class="field">Endereço do motor<input id="cfgApi" value="${esc(S.api)}"></label><label class="field">Chave de acesso<input id="cfgKey" type="password" autocomplete="off" value="${esc(S.apiKey)}"></label><div class="bts"><button class="btn pri" data-act="savecfg">Salvar</button><span class="small mut">${engineOnline ? 'Motor ligado' : 'Motor desligado'}</span></div><details><summary class="small mut">Gerar chaves novas</summary><p class="note">As chaves são criadas neste navegador. Cole cada uma no Cloudflare como <b>Secreto</b>. Trocar o ENC_KEY desconecta todas as contas.</p><button class="btn" data-act="genkeys">Gerar chaves</button><div id="keys"></div></details>`
    }[cfgTab];
    return `<div class="tabs cfg" role="tablist">${T.map(t => `<button role="tab" aria-selected="${cfgTab === t[0]}" class="${cfgTab === t[0] ? 'on' : ''}" data-cfg="${t[0]}">${ic(t[1], 15)} ${t[2]}</button>`).join('')}</div><div class="cfgb">${body}</div>`;
  }

  /* ---------- janelas ---------- */
  function sheet(html, label) { layer.innerHTML = `<div class="ov sh" data-ovl><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</div></div>`; }
  function close() { if (draft && draft.video && draft.video.xhr) { try { draft.video.xhr.abort(); } catch (e) {} } draft = null; layer.innerHTML = ''; }
  const xBtn = '<button class="xb" data-close aria-label="Fechar">' + ic('x') + '</button>';
  function newConn() { document.body.classList.remove('menu'); sheet(`${xBtn}<h2>Nova conexão</h2><div class="nl">${ORDER.map(k => `<button data-net="${k}">${tile(k, 38)}<b>${NETS[k].n}</b></button>`).join('')}</div>`, 'Nova conexão'); }
  /* Instagram só abre em instagram.com. Sem a chave do login direto, explica o que falta em vez de mandar para o Facebook. */
  function igSheet() {
    const li = ['No Cloudflare, abra <b>jzhub-motor → Configurações → Variáveis</b> e adicione o secreto <b>IGD_APP_SECRET</b> com a chave do app do Instagram.', 'Em cada conta, abra <a href="https://www.instagram.com/accounts/manage_access/" target="_blank" rel="noopener">Apps e sites</a>, toque em <b>Convites do testador</b> e aceite o <b>test-IG</b>.'];
    sheet(`<button class="xb bk" data-act="newconn" aria-label="Voltar">${ic('back')}</button>${xBtn}<div class="ns">${tile('instagram', 52)}<h2>Conectar Instagram</h2><p class="mut">O login direto no Instagram ainda está desligado. Faltam dois passos:</p><ul>${li.map((r, i) => `<li><b class="num">${i + 1}</b><span>${r}</span></li>`).join('')}</ul></div><div class="sf"><button data-act="newconn">Voltar</button><button class="go" data-act="igcheck">Já fiz, conectar</button></div>`, 'Conectar Instagram');
  }
  function netSheet(k) {
    if (k === 'instagram' && igMode !== 'direto') return igSheet();
    const n = NETS[k], extra = k === 'instagram' ? ['Convite do <b>test-IG</b> aceito nesta conta (Instagram → Apps e sites → Convites do testador).'] : [];
    sheet(`<button class="xb bk" data-act="newconn" aria-label="Voltar">${ic('back')}</button>${xBtn}<div class="ns">${tile(k, 52)}<h2>Conectar ${n.n}</h2><p class="mut">Vincule sua conta do ${n.n} para publicar direto pelo JZ Hub.</p><ul>${n.req.concat(extra).map(r => `<li>${ic('check', 15)}<span>${r}</span></li>`).join('')}</ul></div><div class="sf"><button data-act="newconn">Voltar</button><button class="go" data-connect="${k}">Conectar ${n.n}</button></div>`, 'Conectar ' + n.n);
  }
  async function connect(net, btn) {
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="spin"></i> Abrindo...'; }
    try {
      const r = await api('/auth/' + net + '/start', { method: 'POST' }); if (!r || !/^https:\/\//.test(r.url || '')) throw new Error('O motor não abriu o login.');
      if (net === 'instagram' && /(^|\.)facebook\.com$/.test(new URL(r.url).hostname)) return igSheet();
      location.href = r.url;
    }
    catch (e) { lastErr = e.message; close(); location.hash = '#conexoes'; render(); }
  }
  function accMenu(id) {
    const a = acc(id); if (!a) return; const nm = NETS[a.net] ? NETS[a.net].n : 'Google Drive';
    sheet(`${xBtn}<h2>Desconectar conta</h2><p class="mut c">Tem certeza de que quer desconectar esta conta? Os posts na fila dela não vão sair.</p><div class="who">${avatar(a, 34)}<span><b>${esc(a.handle)}</b><span class="small mut">${nm}</span></span></div><div class="sf"><button data-close>Cancelar</button><button class="go" data-disc="${a.id}">Desconectar</button></div>`, 'Desconectar conta');
  }
  function postSheet(id) { const p = S.posts.find(x => x.id === id); if (p) sheet(`${xBtn}<h2>Post</h2><div class="ps">${card(p)}</div>`, 'Post'); }

  /* ---------- criar post ---------- */
  let draft = null;
  const local = ms => { const d = new Date(ms); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
  const blank = () => ({ id: uid(), accounts: [], caption: '', video: null, thumb: '', opts: { tiktok: { privacy: null, comment: false, duet: false, stitch: false, commercial: false, yourBrand: false, branded: false }, instagram: { collab: '', feed: true, cover: '' }, youtube: { title: '', visibility: 'public' } }, when: '', step: 1, preview: 'instagram' });
  function openCreate(aid, when) {
    document.body.classList.remove('menu');
    if (!socials().length) { toast('Conecte uma conta primeiro'); return newConn(); }
    draft = blank(); if (aid && acc(aid)) { draft.accounts = [aid]; draft.preview = acc(aid).net; } if (when && when > Date.now()) draft.when = local(when);
    renderCreate();
  }
  function warnings() {
    const s = draft.video && draft.video.secs, w = []; if (!s) return w;
    draft.accounts.map(acc).filter(Boolean).forEach(a => {
      if (a.net === 'facebook' && (s < 3 || s > 90)) w.push(`O Facebook só aceita vídeos de 3 a 90 segundos. Este tem ${Math.round(s)}.`);
      if (a.net === 'tiktok' && a.maxDuration && s > a.maxDuration) w.push(`${a.handle} só aceita vídeos de até ${Math.round(a.maxDuration / 60)} min no TikTok.`);
    });
    return [...new Set(w)];
  }
  function renderCreate() {
    const D = draft, has = {}; D.accounts.map(acc).filter(Boolean).forEach(a => { has[a.net] = true; });
    const tts = D.accounts.map(acc).filter(a => a && a.net === 'tiktok');
    const privs = PRIV.filter(p => tts.every(a => !Array.isArray(a.privacy) || !a.privacy.length || a.privacy.includes(p[0])));
    const off = { comment: tts.some(a => a.commentDisabled), duet: tts.some(a => a.duetDisabled), stitch: tts.some(a => a.stitchDisabled) };
    if (D.opts.tiktok.privacy && !privs.some(p => p[0] === D.opts.tiktok.privacy)) D.opts.tiktok.privacy = null;
    const tt = D.opts.tiktok, br = tt.commercial && tt.branded, needP = has.tiktok && !tt.privacy, needC = has.tiktok && tt.commercial && !tt.yourBrand && !tt.branded, v = D.video;
    const up = v && !v.url && !v.err, can = D.accounts.length && v && v.url, warn = warnings();
    const vi = !v ? '<span class="mut">Toque no + para escolher o vídeo</span>' : `<span class="vi"><b>${esc(v.name)}</b>${v.err ? `<span class="je">${esc(v.err)}</span>` : v.url ? `<span class="mut">${v.size ? (v.size / 1048576).toFixed(1) + ' MB · ' : ''}pronto, sem compressão</span>` : `<span class="mut">Enviando… <span id="vpct">${v.pct || 0}%</span></span><span class="bar"><i id="vbar" style="width:${v.pct || 0}%"></i></span>`}</span>`;
    const s1 = `<div class="pick"><button class="padd" data-act="newconn2" aria-label="Conectar outra conta">${ic('plus')}</button>${socials().map(a => `<button class="${D.accounts.includes(a.id) ? 'on' : ''}" data-pick="${a.id}" aria-pressed="${D.accounts.includes(a.id)}" title="${esc(a.handle)} · ${NETS[a.net].n}">${avatar(a, 38)}</button>`).join('')}</div>` +
      `<div class="small mut">${D.accounts.length ? esc(D.accounts.map(acc).filter(Boolean).map(a => a.handle).join(', ')) : 'Toque nas contas que vão receber o post'}</div>` +
      `<div class="cap"><label class="vh" for="cap">Legenda</label><textarea id="cap" maxlength="2200" placeholder="Escreva a legenda do seu post...">${esc(D.caption)}</textarea><div class="capb"><label class="media" title="Escolher vídeo">${D.thumb ? `<img src="${esc(D.thumb)}" alt="">` : ic('plus', 20)}<input type="file" accept="video/*" id="vfile" class="vh"></label>${vi}<span class="cnt">${D.caption.length}/2200</span></div></div>` +
      (!driveAcc() ? '<div class="warnbox">Para enviar vídeos, conecte o Google Drive em <a href="#config" data-close>Configurações → Vídeos</a>.</div>' : '') + warn.map(w => `<div class="warnbox">${esc(w)}</div>`).join('') +
      `<details${v && v.url && !v.size ? ' open' : ''}><summary class="small mut">Usar um vídeo que já está no meu Google Drive</summary><label class="field">Link do vídeo<input id="vlink" placeholder="https://drive.google.com/file/d/..." value="${esc(v && !v.size && v.url || '')}"></label></details>`;
    let s2 = `<div class="netbox"><h3>Quando publicar</h3><div class="opts"><button class="opt${D.when ? '' : ' on'}" data-now>Agora</button><button class="opt${D.when ? ' on' : ''}" data-later>Agendar</button></div>${D.when ? `<label class="field">Data e hora<input type="datetime-local" id="when" value="${esc(D.when)}"></label>` : ''}</div>`;
    if (has.tiktok) s2 += `<div class="netbox"><h3>${tile('tiktok', 20)} TikTok</h3>${tts.map(a => `<div class="ttwho">${avatar(a, 30)}<span class="small mut">Postando como <b>${esc(a.name || a.handle)}</b><br>${esc(a.handle)}</span></div>`).join('')}<div class="field">Quem pode ver este vídeo<div class="opts">${privs.map(p => `<button class="opt${tt.privacy === p[0] ? ' on' : ''}" data-priv="${p[0]}"${br && p[0] === 'SELF_ONLY' ? ' disabled' : ''}>${p[1]}</button>`).join('')}</div></div><div class="field">Permitir<div class="opts">${[['comment', 'Comentar'], ['duet', 'Dueto'], ['stitch', 'Costura']].map(x => `<button class="sw${tt[x[0]] && !off[x[0]] ? ' on' : ''}" role="switch" aria-checked="${!!tt[x[0]] && !off[x[0]]}" data-tt="${x[0]}"${off[x[0]] ? ' disabled' : ''}><i></i>${x[1]}</button>`).join('')}</div>${Object.values(off).some(Boolean) ? '<span class="small mut">O que está apagado foi desligado nas configurações dessa conta do TikTok.</span>' : ''}</div><button class="sw${tt.commercial ? ' on' : ''}" role="switch" aria-checked="${tt.commercial}" data-tt="commercial"><i></i>Divulgar conteúdo comercial</button>${tt.commercial ? `<label class="small"><input type="checkbox" data-ttc="yourBrand"${tt.yourBrand ? ' checked' : ''}> Sua marca: você promove a si mesmo ou seu negócio</label><label class="small"><input type="checkbox" data-ttc="branded"${tt.branded ? ' checked' : ''}> Conteúdo de marca: você promove outra marca</label><span class="small mut">${needC ? 'Escolha pelo menos uma opção.' : tt.branded ? 'O vídeo será marcado como "Parceria paga".' : 'O vídeo será marcado como "Conteúdo promocional".'}</span>` : ''}<p class="note">Ao postar, você concorda com a ${br ? '<a href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noopener">Política de Conteúdo de Marca</a> e a ' : ''}<a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener">Confirmação de Uso de Música</a> do TikTok. O vídeo pode levar alguns minutos para aparecer no perfil.</p></div>`;
    if (has.instagram) s2 += `<div class="netbox"><h3>${tile('instagram', 20)} Instagram</h3><button class="sw${D.opts.instagram.feed ? ' on' : ''}" role="switch" aria-checked="${D.opts.instagram.feed}" data-igfeed><i></i>Mostrar também no feed</button><label class="field">Colaboradores (até 3, separados por vírgula)<input id="igcollab" placeholder="@usuario" value="${esc(D.opts.instagram.collab)}"></label></div>`;
    if (has.youtube) s2 += `<div class="netbox"><h3>${tile('youtube', 20)} YouTube</h3><label class="field">Título (vazio usa a primeira linha da legenda)<input id="yttitle" maxlength="100" value="${esc(D.opts.youtube.title)}"></label><label class="field">Visibilidade<select id="ytvis">${[['public', 'Público'], ['unlisted', 'Não listado'], ['private', 'Privado']].map(x => `<option value="${x[0]}"${D.opts.youtube.visibility === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label></div>`;
    if (has.facebook) s2 += `<div class="netbox"><h3>${tile('facebook', 20)} Facebook</h3><div class="small mut">Sai como Reel público na Página, com a mesma legenda.</div>${warn.filter(w => /Facebook/.test(w)).map(w => `<div class="warnbox">${esc(w)}</div>`).join('')}</div>`;
    const pv = D.preview, pa = D.accounts.map(acc).find(a => a && a.net === pv), blocked = D.step === 2 && (needP || needC || (D.when && new Date(D.when) < new Date()));
    const go = D.step === 1 ? 'Continuar' : needP ? 'Escolha quem vê no TikTok' : needC ? 'Escolha o tipo de divulgação' : blocked ? 'Escolha um horário futuro' : D.when ? 'Agendar' : 'Publicar agora';
    const old = $('.modal .ml'), top = old ? old.scrollTop : 0, pvon = $('.modal.pvon');
    layer.innerHTML = `<div class="ov"><div class="modal${pvon ? ' pvon' : ''}" role="dialog" aria-modal="true" aria-label="Criar post"><div class="mh"><b>Criar post</b><span class="bts"><button class="xb st mob" data-act="pvtoggle" aria-label="Prévia">${ic('eye')}</button><button class="xb st" data-close aria-label="Fechar">${ic('x')}</button></span></div><div class="mb"><div class="ml">${D.step === 1 ? s1 : s2}</div><div class="mr"><div class="seg">${ORDER.map(k => `<button class="${pv === k ? 'on' : ''}" data-pvw="${k}">${NETS[k].n}</button>`).join('')}</div><div class="phone">${v && v.local ? `<video src="${v.local}" muted loop autoplay playsinline></video>` : D.thumb ? `<img src="${esc(D.thumb)}" alt="">` : `<div class="ph">${NETS[pv].n}</div>`}<div class="ov2"><b>${esc(pa ? pa.handle : 'Sua conta')}</b><br><span id="pvcap">${esc(D.caption || 'Sua legenda aparece aqui')}</span></div></div></div></div><div class="mf"><button class="btn" data-act="${D.step === 1 ? 'savedraft' : 'prev'}">${D.step === 1 ? 'Salvar rascunho' : 'Voltar'}</button><button class="btn pri" data-act="${D.step === 1 ? 'next' : 'schedule'}"${(D.step === 1 ? !can : blocked) ? ' disabled' : ''}>${D.step === 1 && up ? 'Enviando vídeo…' : go}</button></div></div></div>`;
    $('.modal .ml').scrollTop = top;
    const on = (q, ev, f) => { const e = $(q); if (e) e.addEventListener(ev, () => f(e)); };
    on('#cap', 'input', e => { D.caption = e.value; $('.cnt').textContent = e.value.length + '/2200'; $('#pvcap').textContent = e.value || 'Sua legenda aparece aqui'; });
    on('#vfile', 'change', e => { const f = e.files[0]; if (f) pickVideo(f); });
    on('#vlink', 'change', e => { const u = e.value.trim(); if (!u) return; if (v && v.xhr) v.xhr.abort(); D.thumb = ''; D.video = /drive\.google\.com|^[\w-]{20,}$/.test(u) ? { name: 'Vídeo do Drive', url: u } : { name: u.slice(0, 60), err: 'Esse link não é do Google Drive.' }; renderCreate(); });
    on('#igcollab', 'input', e => { D.opts.instagram.collab = e.value; }); on('#yttitle', 'input', e => { D.opts.youtube.title = e.value; }); on('#ytvis', 'change', e => { D.opts.youtube.visibility = e.value; });
    on('#when', 'change', e => { D.when = e.value || local(Date.now() + 36e5); renderCreate(); });
  }
  function pickVideo(f) {
    const D = draft; if (D.video && D.video.xhr) D.video.xhr.abort();
    const v = D.video = { name: f.name, size: f.size, type: f.type || 'video/mp4', local: URL.createObjectURL(f), pct: 0 }; D.thumb = '';
    if (!engineOnline) v.err = 'O motor está desligado. Confira a internet e tente de novo.'; else if (!driveAcc()) v.err = 'Conecte o Google Drive em Configurações → Vídeos.'; else upload(f, v);
    readVideo(v, D); renderCreate();
  }
  // Duração (para avisar limite das redes) e miniatura pequena.
  function readVideo(v, D) {
    const el = document.createElement('video'); el.muted = true; el.playsInline = true; el.preload = 'auto'; el.src = v.local;
    const again = () => { if (draft === D && D.video === v && $('.modal')) renderCreate(); };
    el.addEventListener('loadedmetadata', () => { v.secs = isFinite(el.duration) ? el.duration : 0; el.currentTime = Math.min(1, (v.secs || 2) / 2); again(); });
    el.addEventListener('seeked', () => { try { const c = document.createElement('canvas'), r = (el.videoHeight / el.videoWidth) || 1.77; c.width = 90; c.height = Math.min(160, Math.round(90 * r)); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .55); if (u.length < 12000) { D.thumb = u; again(); } } catch (e) {} }, { once: true });
  }
  async function upload(f, v) {
    const again = () => { if (draft && draft.video === v && $('.modal')) renderCreate(); };
    try {
      const r = await api('/upload/start', { method: 'POST', body: JSON.stringify({ name: f.name, size: f.size, type: v.type }) });
      if (!r || !r.url) throw new Error('O Google Drive não abriu o envio. Tente de novo.');
      const d = await new Promise((ok, bad) => {
        const x = v.xhr = new XMLHttpRequest(); x.open('PUT', r.url); x.setRequestHeader('Content-Type', v.type);
        x.upload.onprogress = e => { if (!e.lengthComputable) return; v.pct = Math.min(99, Math.floor(e.loaded / e.total * 100)); const a = $('#vpct'), b = $('#vbar'); if (a) a.textContent = v.pct + '%'; if (b) b.style.width = v.pct + '%'; };
        x.onload = () => { try { if (x.status < 200 || x.status > 299) throw 0; ok(JSON.parse(x.responseText)); } catch (e) { bad(new Error('O Google Drive recusou o envio (' + x.status + '). Escolha o vídeo de novo.')); } };
        x.onerror = () => bad(new Error('A conexão caiu durante o envio. Escolha o vídeo de novo.')); x.onabort = () => bad(null); x.send(f);
      });
      v.url = d.id; v.pct = 100;
    } catch (e) { if (!e) return; v.err = e.message; }
    v.xhr = null; again();
  }
  function edit(id) {
    const p = S.posts.find(x => x.id === id); if (!p) return; const o = JSON.parse(JSON.stringify(p.opts || {}));
    draft = blank(); draft.id = p.id; draft.accounts = (p.accounts || []).filter(acc); draft.caption = p.caption || ''; draft.thumb = S.thumbs[p.id] || '';
    if (p.video && p.video.url) draft.video = { name: p.video.name || 'Vídeo do Drive', url: p.video.url, size: p.video.size };
    Object.assign(draft.opts.tiktok, o.tiktok); Object.assign(draft.opts.instagram, o.instagram, { collab: [].concat((o.instagram || {}).collab || []).join(', ') }); Object.assign(draft.opts.youtube, o.youtube);
    if (p.when && new Date(p.when) > new Date()) draft.when = local(p.when); renderCreate();
  }
  async function finish(status, btn) {
    const D = draft, p = { id: D.id, accounts: D.accounts.slice(), caption: D.caption, video: D.video && D.video.url ? { name: D.video.name, size: D.video.size, url: D.video.url } : null, opts: JSON.parse(JSON.stringify(D.opts)), when: D.when ? new Date(D.when).toISOString() : null, status, created: new Date().toISOString() };
    p.opts.instagram.collab = D.opts.instagram.collab.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
    if (status !== 'rascunho') {
      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="spin"></i> Enviando...'; }
      try { Object.assign(p, await api('/posts', { method: 'POST', body: JSON.stringify({ ...p, thumb: D.thumb }) })); } catch (e) { toast('Não deu: ' + e.message); if (draft === D) renderCreate(); return; }
    }
    if (D.thumb) S.thumbs[p.id] = D.thumb;
    S.posts = S.posts.filter(x => x.id !== p.id).concat(p); save(); close();
    postTab = status === 'rascunho' ? 'rascunho' : 'programado'; filterAcc = ''; location.hash = '#posts'; render();
    toast(status === 'rascunho' ? 'Rascunho salvo neste aparelho' : p.when ? 'Post agendado' : 'Na fila: começa a enviar em até 1 minuto');
  }

  /* ---------- cliques ---------- */
  const go = h => { document.body.classList.remove('menu'); if (cur() === h) render(); else location.hash = '#' + h; };
  const ACT = {
    create: () => openCreate(filterAcc), newconn: newConn, newconn2: async () => { const D = draft; if (D && (D.caption || (D.video && D.video.url))) await finish('rascunho'); else close(); newConn(); },
    menu: () => document.body.classList.toggle('menu'), user: () => { const m = $('#umenu'); m.hidden = !m.hidden; }, pvtoggle: () => $('.modal').classList.toggle('pvon'),
    login: async b => { b.disabled = true; loginErr = ''; try { const r = await (await fetch(S.api.replace(/\/$/, '') + '/login/start', { method: 'POST' })).json(); if (!r.url) throw new Error(r.erro || 'motor fora do ar'); location.href = r.url; } catch (e) { loginErr = 'Não foi possível abrir o login: ' + e.message; render(); } },
    logout: async () => { try { await api('/logout', { method: 'POST' }); } catch (e) {} S.apiKey = ''; S.accounts = []; S.metrics = {}; S.posts = S.posts.filter(p => p.status === 'rascunho'); S.thumbs = pickDraftThumbs(); thumbsLoaded = false; save(); render(); },
    igcheck: async b => { const t = b.textContent; b.disabled = true; b.innerHTML = '<i class="spin"></i> Verificando...'; try { igMode = (await api('/health')).instagram || 'meta'; } catch (e) {} if (igMode === 'direto') return connect('instagram', b); b.disabled = false; b.textContent = t; toast('A chave ainda não apareceu. Se acabou de salvar, espere 20 segundos.'); },
    clearerr: () => { lastErr = ''; render(); }, next: () => { draft.step = 2; renderCreate(); }, prev: () => { draft.step = 1; renderCreate(); },
    savedraft: () => { if (draft.video && draft.video.xhr) return toast('Espere o vídeo terminar de subir'); finish('rascunho'); }, schedule: b => finish('programado', b),
    igadd: async b => { b.disabled = true; try { const r = await api('/instagram/add', { method: 'POST', body: JSON.stringify({ ids: $('#igids').value }) }); if (r.ok.length) { igPend = false; toast('Conectadas: ' + r.ok.join(', ')); } if (r.fail.length) lastErr = r.fail.join(' · '); } catch (e) { lastErr = e.message; } lastSig = ''; document.activeElement.blur(); sync(); },
    savecfg: () => { S.api = $('#cfgApi').value.trim() || MOTOR; S.apiKey = $('#cfgKey').value.trim(); save(); toast('Configuração salva'); lastSig = ''; document.activeElement.blur(); sync(); },
    genkeys: () => { const r = n => { const b = new Uint8Array(n); crypto.getRandomValues(b); return btoa(String.fromCharCode(...b)); }; $('#keys').innerHTML = [['ACCESS_KEY', r(24).replace(/[+/=]/g, 'x')], ['ENC_KEY', r(32)]].map(k => `<label class="field">${k[0]}<span class="bts"><input readonly value="${k[1]}"><button class="btn" data-copy="${k[1]}">Copiar</button></span></label>`).join(''); },
    csv: () => { const q = c => { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""').replace(/\n/g, ' ') + '"'; }; const rows = [['data', 'status', 'contas', 'legenda', 'views', 'link']].concat(S.posts.map(p => [postAt(p).toLocaleString('pt-BR'), p.status, (p.accounts || []).map(i => (acc(i) || {}).handle || i).join(' '), p.caption, mt(p).views, p.link])); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(';')).join('\n')], { type: 'text/csv' })); a.download = 'jzhub-publicacoes.csv'; a.click(); }
  };
  document.addEventListener('click', async e => {
    const um = $('#umenu'); if (um && !um.hidden && !e.target.closest('.me')) um.hidden = true;
    if (e.target.hasAttribute && e.target.hasAttribute('data-ovl')) return close();
    const slot = !e.target.closest('button,a') && e.target.closest('[data-slot]'); if (slot) return openCreate(filterAcc, +slot.dataset.slot);
    const t = e.target.closest('button,a'); if (!t || t.disabled) return; const d = t.dataset;
    if (d.close !== undefined) { close(); if (t.tagName === 'A') { cfgTab = 'videos'; if (cur() === 'config') render(); } return; }
    if (t.tagName === 'A' && t.closest('.side')) { document.body.classList.remove('menu'); return; }
    if (d.act && ACT[d.act]) return ACT[d.act](t);
    if (d.go) { if (d.go === 'posts') postTab = t.closest('.seg') ? postTab : 'publicado'; return go(d.go); }
    if (d.drafts !== undefined) { postTab = 'rascunho'; return go('posts'); } if (d.errs !== undefined) { postTab = 'erro'; return go('posts'); }
    if (d.net) return netSheet(d.net); if (d.connect) return connect(d.connect, t); if (d.drive !== undefined) return connect('drive', t);
    if (d.openacc) { openAcc = openAcc === d.openacc ? '' : d.openacc; return renderSide(); }
    if (d.newfor) return openCreate(d.newfor);
    if (d.acctab) { const [a, tab] = d.acctab.split('|'); filterAcc = a; postTab = tab; return go('posts'); }
    if (d.menu) return accMenu(d.menu);
    if (d.disc) { t.disabled = true; try { await api('/accounts/' + d.disc, { method: 'DELETE' }); S.accounts = S.accounts.filter(a => a.id !== d.disc); if (filterAcc === d.disc) filterAcc = ''; save(); toast('Conta desconectada'); } catch (x) { toast('Não deu: ' + x.message); } close(); return render(); }
    if (d.post) return postSheet(d.post); if (d.pt) { postTab = d.pt; return render(); } if (d.cfg) { cfgTab = d.cfg; return render(); }
    if (d.cal) { const n = +d.cal; calRef = !n ? new Date() : calMode === 'semana' ? add(calRef, n * 7) : new Date(calRef.getFullYear(), calRef.getMonth() + n, 1); return render(); }
    if (d.retry) { t.disabled = true; try { await api('/posts/' + d.retry + '/retry', { method: 'POST' }); toast('Vai tentar de novo em até 1 minuto'); } catch (x) { toast('Não deu: ' + x.message); } close(); return sync(); }
    if (d.edit) return edit(d.edit);
    if (d.del) {
      if (!t.classList.contains('sure')) { const s = t.querySelector('span'), o = s.textContent; t.classList.add('sure'); s.textContent = 'Confirmar'; setTimeout(() => { if (t.isConnected) { t.classList.remove('sure'); s.textContent = o; } }, 3000); return; }
      const p = S.posts.find(x => x.id === d.del); try { if (p && p.jobs) await api('/posts/' + d.del, { method: 'DELETE' }); S.posts = S.posts.filter(x => x.id !== d.del); save(); toast('Removido'); } catch (x) { toast('Não deu: ' + x.message); } close(); return render();
    }
    if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast('Copiado'); } catch (x) { toast('Selecione e copie manualmente'); } return; }
    if (!draft) return;
    if (d.pick) { const i = draft.accounts.indexOf(d.pick); if (i > -1) draft.accounts.splice(i, 1); else { draft.accounts.push(d.pick); draft.preview = acc(d.pick).net; } return renderCreate(); }
    if (d.pvw) { draft.preview = d.pvw; return renderCreate(); } if (d.now !== undefined) { draft.when = ''; return renderCreate(); } if (d.later !== undefined) { draft.when = draft.when || local(Date.now() + 36e5); return renderCreate(); }
    if (d.priv) { draft.opts.tiktok.privacy = d.priv; return renderCreate(); }
    if (d.tt) { const o = draft.opts.tiktok; o[d.tt] = !o[d.tt]; if (d.tt === 'commercial' && !o.commercial) o.yourBrand = o.branded = false; return renderCreate(); }
    if (d.igfeed !== undefined) { draft.opts.instagram.feed = !draft.opts.instagram.feed; return renderCreate(); }
  });
  document.addEventListener('change', e => {
    const d = e.target.dataset || {};
    if (d.chg) { const v = e.target.value; e.target.blur(); if (d.chg === 'filter') filterAcc = v; if (d.chg === 'calmode') calMode = v; if (d.chg === 'insdays') insDays = +v; return render(); }
    if (d.ttc && draft) { const o = draft.opts.tiktok; o[d.ttc] = e.target.checked; if (o.branded && o.privacy === 'SELF_ONLY') o.privacy = null; renderCreate(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (layer.innerHTML) close(); else document.body.classList.remove('menu'); } });
  window.addEventListener('hashchange', () => { document.body.classList.remove('menu'); render(); window.scrollTo(0, 0); });

  /* ---------- início ---------- */
  const intro = document.getElementById('intro'), appEl = $('.app');
  const endIntro = () => { if (!intro.isConnected) return; intro.remove(); appEl.classList.add('enter'); setTimeout(() => appEl.classList.remove('enter'), 1200); };
  const q = new URLSearchParams(location.search), lm = location.hash.match(/^#login=([0-9a-f]{72})$/), back = q.get('ok') || q.get('erro') || q.get('pend') || q.get('loginerro') || lm;
  let msg = '';
  if (lm) { S.apiKey = lm[1]; save(); msg = 'Bem-vindo, João'; }
  if (q.get('loginerro')) loginErr = q.get('loginerro');
  if (q.get('ok')) msg = 'Conta conectada: ' + q.get('ok');
  if (q.get('erro')) lastErr = q.get('erro');
  if (q.get('pend') === 'instagram') igPend = true;
  if (back) history.replaceState(null, '', location.pathname + (lm || q.get('loginerro') ? '#inicio' : '#conexoes'));
  if (intro) { if (back) intro.remove(); else { intro.addEventListener('click', endIntro); intro.addEventListener('animationend', e => { if (e.animationName === 'introOut') endIntro(); }); } }
  render(); if (msg) toast(msg); sync();
  const busy = () => S.posts.some(p => p.status === 'enviando' || p.status === 'processando' || (p.status === 'programado' && (!p.when || new Date(p.when) <= new Date())));
  setInterval(() => { if (!document.hidden && !layer.innerHTML && busy()) sync(); }, 10000);
  setInterval(() => { if (!document.hidden && !layer.innerHTML) sync(); }, 45000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
})();
