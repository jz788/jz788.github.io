/* JZ Hub — app (telas). Os dados ficam neste navegador; o envio às redes é feito pelo motor (API). */
(function () {
  'use strict';
  var KEY = 'jzhub.v1';
  var MOTOR = 'https://jzhub-motor.joaope788.workers.dev';
  var NETS = { tiktok: { s: 'TT', n: 'TikTok', c: 'tt' }, instagram: { s: 'IG', n: 'Instagram', c: 'ig' }, youtube: { s: 'YT', n: 'YouTube', c: 'yt' } };
  var PRIV = [['PUBLIC_TO_EVERYONE', 'Todos'], ['MUTUAL_FOLLOW_FRIENDS', 'Amigos'], ['FOLLOWER_OF_CREATOR', 'Seguidores'], ['SELF_ONLY', 'Só eu']];
  var S = load();
  var engineOnline = false;
  var lastErr = '';
  var igPend = false;
  var view = document.getElementById('view');
  var layer = document.getElementById('layer');

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.accounts) { if (!s.api) s.api = MOTOR; return s; } } catch (e) {}
    return { api: MOTOR, apiKey: '', accounts: [], posts: [] };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function fmt(iso) { if (!iso) return 'Agora'; var d = new Date(iso); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function acc(id) { return S.accounts.find(function (a) { return a.id === id; }); }
  function socials() { return S.accounts.filter(function (a) { return NETS[a.net]; }); }
  function driveAcc() { return S.accounts.find(function (a) { return a.net === 'drive'; }); }
  function avatar(a, big) {
    var n = NETS[a.net] || { s: 'D', c: 'yt' };
    return '<span class="av"' + (big ? ' style="width:34px;height:34px"' : '') + '>' + (a.avatar ? '<img src="' + esc(a.avatar) + '" alt="">' : esc((a.name || a.handle || '?').replace('@', '').charAt(0).toUpperCase())) + '<span class="net ' + n.c + '" aria-hidden="true">' + n.s.charAt(0) + '</span></span>';
  }

  /* ---------- motor (API) ---------- */
  function api(path, opt) {
    opt = opt || {};
    opt.headers = Object.assign({ 'Content-Type': 'application/json' }, S.apiKey ? { Authorization: 'Bearer ' + S.apiKey } : {}, opt.headers || {});
    return fetch(S.api.replace(/\/$/, '') + path, opt).then(function (r) { return r.text().then(function (t) { var d = null; try { d = JSON.parse(t); } catch (e) {} if (r.status === 401 && S.apiKey && path !== '/logout') { S.apiKey = ''; save(); setTimeout(route, 0); } if (!r.ok) throw new Error((d && d.erro) || t || ('erro ' + r.status)); return d; }); });
  }
  function checkEngine() {
    if (!S.api || !S.apiKey) { engineOnline = false; if (S.apiKey) renderSide(); return; }
    api('/health').then(function () { engineOnline = true; return api('/accounts'); }).then(function (list) {
      if (Array.isArray(list)) { S.accounts = list; save(); }
      return api('/posts');
    }).then(function (posts) { if (Array.isArray(posts)) { S.posts = posts.concat(S.posts.filter(function (p) { return p.status === 'rascunho' && !posts.some(function (q) { return q.id === p.id; }); })); save(); } route(); }).catch(function () { engineOnline = false; renderSide(); });
  }

  /* ---------- barra lateral ---------- */
  function renderSide() {
    var c = $('#sideConns');
    c.innerHTML = socials().length ? socials().map(function (a) { return '<div class="conn">' + avatar(a) + '<span>' + esc(a.handle || a.name) + '</span></div>'; }).join('') : '<div class="empty-side">Nenhuma conta conectada. Clique em + para conectar quantas quiser.</div>';
    $('#engine').innerHTML = '<b style="background:' + (engineOnline ? 'var(--ok)' : '#555') + '"></b>' + (engineOnline ? 'Motor ligado' : 'Motor desligado');
    var today = new Date().toDateString();
    var sent = function (net) { return S.posts.filter(function (p) { return p.status === 'publicado' && new Date(p.when || p.created).toDateString() === today && p.accounts.some(function (id) { var a = acc(id); return a && a.net === net; }); }).length; };
    $('#quota').innerHTML = '<div class="small mut">Cotas de hoje</div>' + [['YouTube', sent('youtube'), 100], ['Instagram', sent('instagram'), 100], ['TikTok', sent('tiktok'), 15]].map(function (q) {
      return '<div><div class="row"><span>' + q[0] + '</span><span>' + q[1] + ' / ' + q[2] + (q[0] === 'TikTok' ? ' por conta' : '') + '</span></div><div class="bar"><i style="width:' + Math.min(100, q[1] / q[2] * 100) + '%"></i></div></div>';
    }).join('');
    document.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.r === curRoute()); });
  }

  /* ---------- rotas ---------- */
  function curRoute() { return (location.hash || '#inicio').slice(1).split('?')[0] || 'inicio'; }
  function route() {
    document.body.classList.remove('menu');
    if (!S.apiKey) { document.body.classList.add('nolog'); return renderLogin(); }
    document.body.classList.remove('nolog');
    renderSide();
    var r = curRoute();
    ({ inicio: renderHome, posts: renderPosts, calendario: renderCalendar, insights: renderInsights, conexoes: renderConnections, config: renderConfig }[r] || renderHome)();
  }
  window.addEventListener('hashchange', route);

  var loginErr = '';
  function renderLogin() {
    view.innerHTML = '<div class="login rise"><div class="lg-logo">JZ<span>Hub</span><i></i></div><h1>Boas-vindas ao JZ Hub</h1><p class="mut">Entre com a sua conta do Google</p>' +
      (loginErr ? '<div class="warnbox">' + esc(loginErr) + '</div>' : '') +
      '<button class="btn pri block" data-act="login"><svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><path fill="#000" d="M17.6 9.2c0-.6-.1-1.2-.2-1.7H9v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z"/><path fill="#000" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18z"/><path fill="#000" d="M3.9 10.7a5.4 5.4 0 0 1 0-3.4V5H.9a9 9 0 0 0 0 8z"/><path fill="#000" d="M9 3.6c1.3 0 2.5.5 3.4 1.3L15 2.3A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6z"/></svg>Continuar com Google</button>' +
      '<p class="small mut">Só a conta dona do JZ Hub consegue entrar. Funciona igual no computador e no celular.</p></div>';
  }
  function header(title, sub, right) {
    return '<div class="head"><div><h1>' + title + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap">' + (right || '<button class="btn pri" data-act="create">+ Criar post</button>') + '</div></div>';
  }
  function emptyBox(text, btn) { return '<div class="empty"><div class="eico"><svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 6.5h11"/></svg></div><div>' + text + '</div>' + (btn || '') + '</div>'; }
  function niceErr(e) {
    e = String(e || '');
    if (/network connection lost|network|conexão de rede/i.test(e)) return 'A conexão caiu durante o envio. Clique em "Tentar de novo".';
    if (/timed? ?out|tempo esgotado/i.test(e)) return 'A rede demorou para responder. Clique em "Tentar de novo".';
    return e;
  }
  var ST = { fila: 'na fila', enviando: 'enviando', processando: 'processando na rede', publicado: 'publicado', erro: 'erro', programado: 'agendado', rascunho: 'rascunho' };
  function postRow(p) {
    var as = p.accounts.map(acc).filter(Boolean);
    var cls = { publicado: 'ok', erro: 'err', enviando: 'warn', programado: '', rascunho: '' }[p.status] || '';
    var jobs = p.jobs ? Object.keys(p.jobs).map(function (k) {
      var j = p.jobs[k], a = acc(k), pct = j.up && j.up.size ? Math.floor(j.up.off / j.up.size * 100) : null;
      var txt = (a ? a.handle : 'conta') + ': ' + (ST[j.status] || j.status) + (j.status === 'enviando' && pct !== null ? ' ' + pct + '%' : '');
      if (j.link) return '<a class="small" style="text-decoration:underline" href="' + esc(j.link) + '" target="_blank" rel="noopener">' + esc(txt) + ' ↗</a>';
      return '<span class="small" style="color:' + (j.status === 'erro' ? '#ff8a94' : 'var(--mut)') + '">' + esc(txt) + (j.error ? ' · ' + esc(niceErr(j.error)) : '') + '</span>';
    }) : [];
    var when = p.when ? fmt(p.when) : (p.status === 'programado' ? 'agora' : fmt(p.created));
    return '<div class="post">' + (as[0] ? avatar(as[0]) : '<span class="av">?</span>') + '<div class="t"><div>' + esc(p.caption || p.video && p.video.name || 'Sem legenda') + '</div><div class="small mut">' + esc(when) + '</div>' + (jobs.length ? '<div style="display:flex;flex-direction:column;gap:2px;white-space:normal">' + jobs.join('') + '</div>' : '') + '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-shrink:0">' +
      (p.status === 'erro' && p.jobs ? '<button class="btn" data-retry="' + esc(p.id) + '">Tentar de novo</button>' : '') +
      (p.status === 'rascunho' ? '<button class="btn" data-edit="' + esc(p.id) + '">Editar</button>' : '') +
      (p.status !== 'enviando' ? '<button class="btn" data-del="' + esc(p.id) + '" title="Excluir da lista do JZ Hub">Excluir</button>' : '') +
      '<span class="pill ' + cls + '">' + esc(ST[p.status] || p.status) + '</span></div></div>';
  }
  function activeCount() { return S.posts.filter(function (p) { return p.status === 'enviando' || (p.status === 'programado' && (!p.when || new Date(p.when) <= new Date())); }).length; }

  function renderHome() {
    var d = new Date();
    var h = d.getHours();
    var hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    var queue = S.posts.filter(function (p) { return p.status === 'programado' || p.status === 'enviando'; }).sort(function (a, b) { return new Date(a.when) - new Date(b.when); });
    var pub = S.posts.filter(function (p) { return p.status === 'publicado'; }).slice(-5).reverse();
    var errs = S.posts.filter(function (p) { return p.status === 'erro'; }).slice(-5).reverse();
    var drafts = S.posts.filter(function (p) { return p.status === 'rascunho'; }).length;
    var week = S.posts.filter(function (p) { return p.status === 'publicado' && (Date.now() - new Date(p.when || p.created)) < 7 * 864e5; }).length;
    view.innerHTML = header(hi + ', João', d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })) +
      '<div class="row3 rise"><div><span class="ring">' + week + '</span><div><div class="lbl">Sequência da semana</div><div class="small mut">' + (week ? week + ' posts nesta semana' : 'Um post nesta semana começa a sequência') + '</div></div></div>' +
      '<div><span class="ring">' + socials().length + '</span><div><div class="lbl">Canais</div><div class="small mut">' + (socials().length ? 'Conectados · <a href="#conexoes" style="text-decoration:underline">adicionar mais</a>' : '<a href="#conexoes" style="text-decoration:underline">Conectar a primeira conta</a>') + '</div></div></div>' +
      '<div><span class="ring">' + drafts + '</span><div><div class="lbl">Rascunhos</div><div class="small mut">' + (drafts ? 'Esperando você' : 'Nada esperando') + '</div></div></div></div>' +
      '<div><div class="small mut" style="margin-bottom:8px"><b style="color:var(--txt)">Esta semana</b></div><div class="grid3">' +
      [['Posts', week], ['Visualizações', 0], ['Engajamento', 0]].map(function (s) { return '<div class="box stat rise"><div class="small mut">' + s[0] + '</div><div class="v">' + s[1] + '</div><div class="small mut">sem mudança</div></div>'; }).join('') + '</div></div>' +
      (errs.length ? '<div><div class="ttl" style="color:#ff8a94">Com erro · ' + errs.length + ' <a href="#posts" data-pt="erro">Ver todos</a></div><div class="box" style="border-color:#5a1d22">' + errs.map(postRow).join('') + '</div></div>' : '') +
      '<div class="two"><div><div class="ttl">A seguir · ' + queue.length + ' na fila</div><div class="box">' + (queue.length ? queue.slice(0, 6).map(postRow).join('') : emptyBox('Nenhum post agendado ainda.', '<button class="btn" data-act="create">+ Criar post</button>')) + '</div></div>' +
      '<div><div class="ttl">Publicados recentemente <a href="#posts">Ver todos</a></div><div class="box">' + (pub.length ? pub.map(postRow).join('') : emptyBox('Seus posts publicados aparecem aqui.')) + '</div></div></div>' +
      '<div><div class="ttl">Atalhos</div><div class="short">' +
      '<button data-act="create"><span>+</span><span><b>Criar post</b><br><span class="small mut">legenda, mídia, agendamento</span></span></button>' +
      '<button data-go="calendario"><span>▦</span><span><b>Calendário</b><br><span class="small mut">o que está agendado</span></span></button>' +
      '<button data-go="posts"><span>▤</span><span><b>Rascunhos</b><br><span class="small mut">termine depois</span></span></button>' +
      '<button data-go="conexoes"><span>◎</span><span><b>Conexões</b><br><span class="small mut">contas sem limite</span></span></button></div></div>';
  }

  var postTab = 'programado', postView = 'lista';
  function renderPosts() {
    var tabs = [['publicado', 'Publicado'], ['programado', 'Fila'], ['rascunho', 'Rascunhos'], ['erro', 'Erros']];
    var list = S.posts.filter(function (p) { return p.status === postTab || (postTab === 'programado' && (p.status === 'enviando' || p.status === 'processando')); });
    view.innerHTML = header('Publicações', '', '<div class="seg"><button class="' + (postView === 'lista' ? 'on' : '') + '" data-pv="lista">Lista</button><button class="' + (postView === 'cal' ? 'on' : '') + '" data-pv="cal">Calendário</button></div><button class="btn" data-act="csv">Exportar CSV</button><button class="btn pri" data-act="create">+ Nova publicação</button>') +
      (postView === 'cal' ? calendarHtml() :
        '<div class="tabs">' + tabs.map(function (t) { var n = S.posts.filter(function (p) { return p.status === t[0]; }).length; return '<button class="' + (postTab === t[0] ? 'on' : '') + '" data-pt="' + t[0] + '">' + t[1] + ' <span class="mut">' + n + '</span></button>'; }).join('') + '</div>' +
        '<div class="box">' + (list.length ? list.map(postRow).join('') : emptyBox('Nada aqui ainda.', '<button class="btn" data-act="create">+ Criar post</button>')) + '</div>');
  }
  function renderCalendar() { view.innerHTML = header('Calendário', 'Semana atual') + calendarHtml(); }
  function calendarHtml() {
    var start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    var days = []; for (var i = 0; i < 7; i++) { var d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
    var hours = []; for (var h = 0; h < 24; h++) hours.push(h);
    var html = '<div class="cal"><div class="h"></div>' + days.map(function (d) { return '<div class="h' + (d.toDateString() === new Date().toDateString() ? ' today' : '') + '">' + d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }) + '</div>'; }).join('');
    hours.forEach(function (h) {
      html += '<div>' + String(h).padStart(2, '0') + ':00</div>';
      days.forEach(function (d) {
        var ps = S.posts.filter(function (p) { var w = new Date(p.when || p.created); if (isNaN(w)) return false; return w.toDateString() === d.toDateString() && w.getHours() === h; });
        html += '<div class="' + (d.toDateString() === new Date().toDateString() ? 'today' : '') + '">' + ps.map(function (p) { var a = acc(p.accounts[0]); return '<span class="chip"' + (p.status === 'erro' ? ' style="border-color:#ff8a94;color:#ff8a94"' : '') + ' title="' + esc(ST[p.status] || p.status) + '">' + esc((a ? NETS[a.net].s + ' · ' : '') + (p.caption || 'post')) + '</span>'; }).join('') + '</div>';
      });
    });
    return html + '</div>';
  }
  function renderInsights() {
    var pub = S.posts.filter(function (p) { return p.status === 'publicado'; });
    var sum = function (k) { return pub.reduce(function (s, p) { return s + ((p.metrics || {})[k] || 0); }, 0); };
    view.innerHTML = header('Insights', 'Tudo liberado, sem plano') + '<div class="grid3">' +
      [['Postagens', pub.length], ['Visualizações', sum('views')], ['Alcance', sum('reach')], ['Reações', sum('likes')], ['Comentários', sum('comments')], ['Compartilhamentos', sum('shares')]].map(function (s) { return '<div class="box stat"><div class="small mut">' + s[0] + '</div><div class="v">' + s[1] + '</div></div>'; }).join('') +
      '</div><p class="note">As métricas chegam pelo motor, que lê cada post publicado nas redes.</p>';
  }
  function renderConnections() {
    view.innerHTML = (lastErr ? '<div class="warnbox" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><span><b>Erro na última conexão:</b> ' + esc(lastErr) + '</span><button class="btn" data-act="clearerr">Fechar</button></div>' : '') + header('Conexões', socials().length + (socials().length === 1 ? ' conta conectada' : ' contas conectadas') + ' · sem limite de contas', '<span></span>') +
      '<div class="nets">' + Object.keys(NETS).map(function (k) { return '<button data-connect="' + k + '"><span class="av"><span class="net ' + NETS[k].c + '" style="position:static;width:24px;height:24px;font-size:10px;border:0">' + NETS[k].s + '</span></span><span><b>+ ' + NETS[k].n + '</b><br><span class="small mut">' + { tiktok: 'Login oficial do TikTok', instagram: 'Entrar com o Instagram', youtube: 'Login do Google do canal' }[k] + '</span></span></button>'; }).join('') + '</div>' +
      (engineOnline && igPend ? '<div class="box" style="padding:14px;display:flex;flex-direction:column;gap:10px' + (igPend ? ';border-color:var(--red)' : '') + '"><b>' + (igPend ? 'Acesso da Meta liberado. Agora informe as contas do Instagram' : 'Adicionar contas do Instagram pelo ID') + '</b><span class="note" style="margin:0">Cole o ID de cada conta do Instagram, um por linha. Use depois de fazer o login em + Instagram.</span><textarea id="igids" rows="3" style="background:#0b0b0b;border:1px solid var(--line2);border-radius:8px;padding:9px 10px;color:var(--txt);resize:vertical" placeholder="17841400000000000"></textarea><button class="btn pri" data-act="igadd" style="align-self:flex-start">Adicionar contas</button></div>' : '') +
      (socials().length ? '<div class="cards">' + socials().map(function (a) { return '<div class="box acc rise"><div style="display:flex;gap:12px;align-items:center">' + avatar(a, true) + '<div><b>' + esc(a.handle) + '</b><div class="small mut">' + NETS[a.net].n + (a.name ? ' · ' + esc(a.name) : '') + '</div></div></div><div style="display:flex;justify-content:space-between;align-items:center"><span class="pill ok">Conectada</span><button class="btn" data-disc="' + a.id + '">Desconectar</button></div></div>'; }).join('') + '</div>'
        : '<div class="box">' + emptyBox('Nenhuma conta conectada. Escolha uma rede acima.') + '</div>');
  }
  function renderConfig() {
    view.innerHTML = header('Configurações', '', '<span></span>') +
      '<div class="box" style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:620px"><b>Motor do JZ Hub</b>' +
      '<label class="field">Endereço do motor<input id="cfgApi" placeholder="https://jzhub-motor.SEU-USUARIO.workers.dev" value="' + esc(S.api) + '"></label>' +
      '<label class="field">Chave de acesso do motor<input id="cfgKey" type="password" autocomplete="off" value="' + esc(S.apiKey) + '"></label>' +
      '<div style="display:flex;gap:8px"><button class="btn pri" data-act="savecfg">Salvar</button><span class="small mut" style="align-self:center">' + (engineOnline ? 'Motor ligado' : 'Motor desligado') + '</span></div>' +
      '<p class="note">Os dados das telas ficam guardados neste navegador. Contas, chaves e envios às redes ficam no motor.</p></div>' +
      '<div class="box" style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:620px"><b>Google Drive dos vídeos</b>' +
      (driveAcc() ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>' + esc(driveAcc().handle) + '</span><span class="pill ok">Conectado</span><button class="btn" data-connect="drive">Reconectar</button><button class="btn" data-disc="' + driveAcc().id + '">Desconectar</button></div><p class="note" style="margin:0">Os vídeos que você escolhe ao criar um post sobem direto para este Drive, pelo seu login.</p>' : '<p class="note" style="margin:0">O motor lê os vídeos do Drive pelo seu login do Google, sem precisar de link público.</p><button class="btn pri" data-connect="drive" style="align-self:flex-start">Conectar Google Drive</button>') + '</div>' +
      '<div class="box" style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:620px"><b>Gerar chaves do motor</b><p class="note" style="margin:0">As chaves são criadas aqui no seu navegador e não vão para nenhum lugar. Copie cada uma e cole no Cloudflare como <b>Secreto</b>. A senha do motor também fica salva neste navegador.</p><button class="btn" data-act="genkeys" style="align-self:flex-start">Gerar chaves</button><div id="keys"></div></div>';
  }
  function rnd(n) { var b = new Uint8Array(n); crypto.getRandomValues(b); return b; }
  function b64(u) { return btoa(String.fromCharCode.apply(null, u)); }

  /* ---------- conectar conta ---------- */
  function connect(net, sure) {
    if (net === 'instagram' && !sure && S.api && engineOnline) {
      modal('<div class="igc"><div class="igc-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="#fff"/></svg></div><b style="font-size:17px">Conectar Instagram</b>' +
        '<p class="mut" style="margin:0">Vincule sua conta do Instagram para publicar direto pelo JZ Hub.</p>' +
        '<div class="igc-req">✓ Requer um perfil do Instagram comercial ou de criador de conteúdo</div>' +
        '<div class="igc-req">Na próxima tela, toque em <b>Continuar com o Instagram</b> e escolha as contas.</div></div>' +
        '<div class="mf"><button class="btn" data-close>Voltar</button><button class="btn pri" data-igok>Conectar Instagram</button></div>', 420);
      return;
    }
    if (S.api && engineOnline) { toast('Abrindo o login oficial...'); api('/auth/' + net + '/start', { method: 'POST' }).then(function (r) { location.href = r.url; }).catch(function (e) { toast('Erro: ' + e.message); }); return; }
    var nm = net === 'drive' ? 'Google Drive' : NETS[net].n;
    modal('<div class="mh"><b>Conectar ' + nm + '</b><button class="btn" data-close>Fechar</button></div><div class="ml"><p>Para conectar contas, o <b>motor do JZ Hub</b> precisa estar ligado. É ele que faz o login oficial com o ' + nm + ' e guarda a chave de acesso com segurança.</p><p class="note">Assim que o motor estiver no ar, este botão abre a tela oficial de login da rede e a conta aparece aqui como conectada.</p><a class="btn pri" href="#config" data-close>Configurar o motor</a></div>', 520);
  }

  /* ---------- criar post ---------- */
  var draft;
  function newDraft() { return { id: uid(), accounts: [], caption: '', video: null, opts: { tiktok: { privacy: null, comment: false, duet: false, stitch: false, commercial: false, yourBrand: false, branded: false }, instagram: { collab: '', feed: true, cover: '' }, youtube: { title: '', visibility: 'public' } }, when: '', step: 1, preview: 'tiktok' }; }
  function openCreate() { draft = newDraft(); renderCreate(); }
  function nets() { var s = {}; draft.accounts.forEach(function (id) { var a = acc(id); if (a) s[a.net] = true; }); return s; }
  function renderCreate() {
    var n = nets();
    var tt = draft.opts.tiktok, branded = tt.commercial && tt.branded;
    var needPriv = n.tiktok && !tt.privacy;
    var needComm = n.tiktok && tt.commercial && !tt.yourBrand && !tt.branded;
    var v = draft.video;
    var canGo = draft.accounts.length && v && (v.url || !engineOnline);
    var vInfo = !v ? '<div class="small mut">Escolha o vídeo do seu computador</div>'
      : '<div class="small" style="min-width:220px"><b>' + esc(v.name) + '</b><br>' +
        (v.err ? '<span style="color:#ff8a94">' + esc(v.err) + '</span>'
          : v.url ? '<span class="mut">' + (v.size ? (v.size / 1048576).toFixed(1) + ' MB · ' : '') + 'pronto no seu Drive, original sem compressão</span>'
          : v.size && engineOnline ? '<span class="mut">Enviando para o seu Drive… <span id="vpct">' + (v.pct || 0) + '%</span></span><div class="bar" style="margin-top:4px;height:5px"><i id="vbar" style="height:5px;transition:width .2s;width:' + (v.pct || 0) + '%"></i></div>'
          : '<span class="mut">' + (v.size ? (v.size / 1048576).toFixed(1) + ' MB' : '') + '</span>') + '</div>';
    var body1 = '<div><div class="small mut" style="margin-bottom:8px">Contas · ' + draft.accounts.length + ' selecionadas</div>' +
      (socials().length ? '<div class="pick">' + socials().map(function (a) { return '<button class="' + (draft.accounts.indexOf(a.id) > -1 ? 'on' : '') + '" data-pick="' + a.id + '" title="' + esc(a.handle) + '" aria-pressed="' + (draft.accounts.indexOf(a.id) > -1) + '">' + avatar(a, true) + '</button>'; }).join('') + '</div>'
        : '<div class="warnbox">Nenhuma conta conectada. <a href="#conexoes" data-close style="text-decoration:underline">Conecte uma conta</a> para escolher aqui.</div>') + '</div>' +
      '<div class="cap"><textarea id="cap" placeholder="Insira as legendas das suas postagens...">' + esc(draft.caption) + '</textarea><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px">' +
      '<div style="display:flex;gap:10px;align-items:center"><label class="media" title="Escolher vídeo">+<input type="file" accept="video/*" id="vfile" hidden></label>' + vInfo + '</div>' +
      '<span class="cnt">' + draft.caption.length + '/2200</span></div></div>' +
      (engineOnline && !driveAcc() ? '<div class="warnbox">Para enviar vídeos, conecte o Google Drive em <a href="#config" data-close style="text-decoration:underline">Configurações</a>.</div>' : '') +
      '<details' + (v && v.url && !v.size ? ' open' : '') + '><summary class="small mut" style="cursor:pointer">Ou use um vídeo que já está no seu Google Drive</summary><label class="field" style="margin-top:8px">Link do vídeo no Drive<input id="vlink" placeholder="https://drive.google.com/file/d/..." value="' + esc(v && !v.size && v.url || '') + '"></label></details>';
    var body2 = '';
    if (n.tiktok) {
      body2 += '<div class="netbox"><h3><span class="net tt" style="position:static;width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:9px">T</span>TikTok</h3>' +
        draft.accounts.map(acc).filter(function (a) { return a && a.net === 'tiktok'; }).map(function (a) { return '<div style="display:flex;gap:10px;align-items:center">' + avatar(a) + '<div class="small"><b>' + esc(a.name || a.handle) + '</b><div class="mut">Postando como ' + esc(a.handle) + (a.maxDuration ? ' · vídeo de até ' + Math.round(a.maxDuration / 60) + ' min' : '') + '</div></div></div>'; }).join('') +
        '<div class="field">Quem pode ver este vídeo *<div class="opts" role="radiogroup">' + PRIV.map(function (p) { var dis = branded && p[0] === 'SELF_ONLY'; return '<button class="opt' + (tt.privacy === p[0] ? ' on' : '') + '" role="radio" aria-checked="' + (tt.privacy === p[0]) + '" data-priv="' + p[0] + '"' + (dis ? ' disabled' : '') + '>' + p[1] + '</button>'; }).join('') + '</div>' + (needPriv ? '<span style="color:var(--warn)">Escolha quem pode ver. Nada vem marcado por padrão.</span>' : '') + '</div>' +
        '<div class="field">Permitir que outras pessoas<div class="opts">' + [['comment', 'Comentar'], ['duet', 'Fazer dueto'], ['stitch', 'Fazer costura']].map(function (x) { return '<button class="sw' + (tt[x[0]] ? ' on' : '') + '" role="switch" aria-checked="' + tt[x[0]] + '" data-tt="' + x[0] + '"><i></i>' + x[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="field"><button class="sw' + (tt.commercial ? ' on' : '') + '" role="switch" aria-checked="' + tt.commercial + '" data-tt="commercial" style="align-self:flex-start"><i></i>Divulgar conteúdo comercial</button>' +
        (tt.commercial ? '<label class="small" style="color:var(--txt)"><input type="checkbox" data-ttc="yourBrand"' + (tt.yourBrand ? ' checked' : '') + '> Sua marca — você promove a si mesmo ou seu negócio</label><label class="small" style="color:var(--txt)"><input type="checkbox" data-ttc="branded"' + (tt.branded ? ' checked' : '') + '> Conteúdo de marca — você promove outra marca ou um terceiro</label><span style="color:' + (needComm ? 'var(--warn)' : 'var(--mut)') + '">' + (needComm ? 'Escolha pelo menos uma opção.' : (tt.branded ? 'O vídeo será marcado como "Parceria paga".' : 'O vídeo será marcado como "Conteúdo promocional".')) + '</span>' : '') + '</div>' +
        '<p class="note" style="margin:0">' + (branded ? 'Ao postar, você concorda com a Política de Conteúdo de Marca e com a Confirmação de Uso de Música do TikTok.' : 'Ao postar, você concorda com a Confirmação de Uso de Música do TikTok.') + ' Depois de publicado, o vídeo pode levar alguns minutos para aparecer no perfil.</p></div>';
    }
    if (n.instagram) {
      body2 += '<div class="netbox"><h3><span class="net ig" style="position:static;width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:9px">I</span>Instagram</h3><label class="field">Colaboradoras (até 3, separadas por vírgula)<input id="igcollab" placeholder="@colaboradora" value="' + esc(draft.opts.instagram.collab) + '"></label><label class="field">Capa (link da imagem)<input id="igcover" placeholder="https://..." value="' + esc(draft.opts.instagram.cover) + '"></label><button class="sw' + (draft.opts.instagram.feed ? ' on' : '') + '" data-igfeed style="align-self:flex-start"><i></i>Compartilhar no feed</button></div>';
    }
    if (n.youtube) {
      body2 += '<div class="netbox"><h3><span class="net yt" style="position:static;width:18px;height:18px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:9px">Y</span>YouTube</h3><label class="field">Título<input id="yttitle" maxlength="100" placeholder="Título do Short" value="' + esc(draft.opts.youtube.title) + '"></label><label class="field">Visibilidade<select id="ytvis"><option value="public"' + (draft.opts.youtube.visibility === 'public' ? ' selected' : '') + '>Público</option><option value="unlisted"' + (draft.opts.youtube.visibility === 'unlisted' ? ' selected' : '') + '>Não listado</option><option value="private"' + (draft.opts.youtube.visibility === 'private' ? ' selected' : '') + '>Privado</option></select></label></div>';
    }
    body2 += '<div class="netbox"><h3>Quando publicar</h3><label class="field">Data e hora (deixe vazio para publicar agora)<input type="datetime-local" id="when" value="' + esc(draft.when) + '"></label></div>';
    var pv = draft.preview, pa = draft.accounts.map(acc).filter(function (a) { return a && a.net === pv; })[0];
    var right = '<div class="small mut">Prévia</div><div class="seg">' + Object.keys(NETS).map(function (k) { return '<button class="' + (pv === k ? 'on' : '') + '" data-pvw="' + k + '">' + NETS[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="phone">' + (draft.video && draft.video.local ? '<video src="' + draft.video.local + '" muted loop autoplay playsinline></video>' : '<div class="ph">' + NETS[pv].n + '</div>') + '<div class="ov2"><b>' + esc(pa ? pa.handle : 'Sua conta') + '</b><br>' + esc(draft.caption || 'Sua legenda aparece aqui') + '</div></div>';
    var blocked = draft.step === 2 && (needPriv || needComm);
    modal('<div class="mh"><div style="display:flex;gap:10px;align-items:center"><b>Criar postagem</b><div class="seg"><button class="' + (draft.step === 1 ? 'on' : '') + '" data-step="1">1 · Conteúdo</button><button class="' + (draft.step === 2 ? 'on' : '') + '" data-step="2"' + (canGo ? '' : ' disabled') + '>2 · Opções e horário</button></div></div><div style="display:flex;gap:6px"><button class="btn mob" data-act="pvtoggle" aria-label="Prévia">👁</button><button class="btn" data-close aria-label="Fechar">✕</button></div></div>' +
      '<div class="mb"><div class="ml">' + (draft.step === 1 ? body1 : body2) + '</div><div class="mr">' + right + '</div></div>' +
      '<div class="mf"><button class="btn" data-act="savedraft">Salvar rascunho</button><div style="display:flex;gap:8px">' + (draft.step === 2 ? '<button class="btn" data-step="1">Voltar</button>' : '') +
      '<button class="btn pri" data-act="' + (draft.step === 1 ? 'next' : 'schedule') + '"' + ((draft.step === 1 ? !canGo : blocked) ? ' disabled' : '') + '>' + (draft.step === 1 ? 'Continuar' : (needPriv ? 'Escolha a privacidade do TikTok' : (draft.when ? 'Agendar post' : 'Publicar agora'))) + '</button></div></div>', 1040, true);
    var cap = $('#cap'); if (cap) cap.addEventListener('input', function () { draft.caption = cap.value; $('.cnt').textContent = cap.value.length + '/2200'; var o = $('.ov2'); if (o) o.lastChild.textContent = cap.value || 'Sua legenda aparece aqui'; });
    var vf = $('#vfile'); if (vf) vf.addEventListener('change', function () {
      var f = vf.files[0]; if (!f) return;
      if (draft.video && draft.video.xhr) try { draft.video.xhr.abort(); } catch (e) {}
      var nv = draft.video = { name: f.name, size: f.size, type: f.type || 'video/mp4', local: URL.createObjectURL(f), pct: 0 };
      if (S.api && engineOnline) { if (driveAcc()) uploadVideo(f, nv); else nv.err = 'Conecte o Google Drive em Configurações para enviar vídeos.'; }
      renderCreate();
    });
    var vl = $('#vlink'); if (vl) vl.addEventListener('change', function () { var u = vl.value.trim(); if (!u) return; if (draft.video && draft.video.xhr) try { draft.video.xhr.abort(); } catch (e) {} draft.video = { name: 'Vídeo do Drive', url: u }; renderCreate(); });
    ['igcollab', 'igcover', 'yttitle', 'ytvis', 'when'].forEach(function (id) { var el = $('#' + id); if (!el) return; el.addEventListener('change', function () { if (id === 'igcollab') draft.opts.instagram.collab = el.value; if (id === 'igcover') draft.opts.instagram.cover = el.value; if (id === 'yttitle') draft.opts.youtube.title = el.value; if (id === 'ytvis') draft.opts.youtube.visibility = el.value; if (id === 'when') { draft.when = el.value; renderCreate(); } }); });
  }
  function uploadVideo(f, v) {
    api('/upload/start', { method: 'POST', body: JSON.stringify({ name: f.name, size: f.size, type: v.type }) }).then(function (r) {
      if (!r || !r.url) throw new Error('O Google Drive não abriu o envio. Tente de novo.');
      return new Promise(function (ok, bad) {
        var x = new XMLHttpRequest(); v.xhr = x;
        x.open('PUT', r.url);
        x.setRequestHeader('Content-Type', v.type);
        x.upload.onprogress = function (e) { if (!e.lengthComputable) return; v.pct = Math.min(99, Math.floor(e.loaded / e.total * 100)); var a = $('#vpct'), b = $('#vbar'); if (a) a.textContent = v.pct + '%'; if (b) b.style.width = v.pct + '%'; };
        x.onload = function () { if (x.status >= 200 && x.status < 300) { try { ok(JSON.parse(x.responseText)); } catch (e) { bad(new Error('Resposta estranha do Google Drive. Tente de novo.')); } } else bad(new Error('O Google Drive recusou o envio (' + x.status + '). Tente de novo.')); };
        x.onerror = function () { bad(new Error('A conexão caiu durante o envio. Escolha o vídeo de novo.')); };
        x.onabort = function () { bad(null); };
        x.send(f);
      });
    }).then(function (d) {
      v.xhr = null; v.url = d.id; v.pct = 100;
      if (draft && draft.video === v && layer.innerHTML) renderCreate();
    }).catch(function (e) {
      v.xhr = null; if (!e) return;
      v.err = e.message;
      if (draft && draft.video === v && layer.innerHTML) renderCreate();
    });
  }
  function toLocalInput(iso) { if (!iso) return ''; var d = new Date(iso); if (isNaN(d)) return ''; return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }
  function editDraft(id) {
    var p = S.posts.find(function (x) { return x.id === id; }); if (!p) return;
    draft = newDraft();
    draft.id = p.id; draft.accounts = (p.accounts || []).filter(acc); draft.caption = p.caption || '';
    draft.video = p.video && (p.video.url || p.video.name) ? { name: p.video.name || 'Vídeo do Drive', url: p.video.url || '' } : null;
    if (draft.video && !draft.video.url) draft.video = null;
    var o = JSON.parse(JSON.stringify(p.opts || {}));
    draft.opts.tiktok = Object.assign(draft.opts.tiktok, o.tiktok || {});
    draft.opts.instagram = Object.assign(draft.opts.instagram, o.instagram || {}, { collab: [].concat((o.instagram || {}).collab || []).join(', ') });
    draft.opts.youtube = Object.assign(draft.opts.youtube, o.youtube || {});
    draft.when = toLocalInput(p.when);
    renderCreate();
  }
  function finishPost(status) {
    var collab = draft.opts.instagram.collab.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
    var p = { id: draft.id, accounts: draft.accounts.slice(), caption: draft.caption, video: draft.video ? { name: draft.video.name, size: draft.video.size, url: draft.video.url || '' } : null, opts: JSON.parse(JSON.stringify(draft.opts)), when: draft.when ? new Date(draft.when).toISOString() : null, status: status, created: new Date().toISOString() };
    p.opts.instagram.collab = collab;
    if (status !== 'rascunho' && S.api && engineOnline) {
      api('/posts', { method: 'POST', body: JSON.stringify(p) }).then(function (r) { Object.assign(p, r || {}); S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); S.posts.push(p); save(); toast(p.when ? 'Post agendado para ' + fmt(p.when) : 'Post na fila: começa a enviar em até 1 minuto'); closeModal(); postTab = 'programado'; postView = 'lista'; location.hash = '#posts'; route(); }).catch(function (e) { toast('Erro no motor: ' + e.message); });
      return;
    }
    S.posts = S.posts.filter(function (x) { return x.id !== p.id; }); S.posts.push(p); save(); closeModal(); route();
    toast(status === 'rascunho' ? 'Rascunho salvo' : 'Post na fila. Ele sai quando o motor estiver ligado.');
  }

  /* ---------- modal ---------- */
  function modal(html, w) { layer.innerHTML = '<div class="ov" data-ovl><div class="modal" role="dialog" aria-modal="true" style="width:min(' + (w || 900) + 'px,100%)">' + html + '</div></div>'; }
  function closeModal() { if (draft && draft.video && draft.video.xhr) { try { draft.video.xhr.abort(); } catch (e) {} } layer.innerHTML = ''; }

  /* ---------- cliques ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,a,[data-ovl]'); if (!t) return;
    if (t.hasAttribute('data-ovl') && e.target === t) { closeModal(); return; }
    var d = t.dataset;
    if (t.tagName === 'A' && t.closest('.side')) document.body.classList.remove('menu');
    if (d.close !== undefined && t.tagName === 'BUTTON') { closeModal(); return; }
    if (d.close !== undefined) closeModal();
    if (d.act === 'login') { t.disabled = true; loginErr = ''; fetch((S.api || MOTOR).replace(/\/$/, '') + '/login/start', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (r) { if (!r.url) throw new Error(r.erro || 'Motor fora do ar'); location.href = r.url; }).catch(function (e) { loginErr = 'Não foi possível abrir o login: ' + e.message; route(); }); return; }
    if (d.act === 'logout') { var k = S.apiKey; api('/logout', { method: 'POST' }).catch(function () {}); S.apiKey = ''; S.accounts = []; S.posts = S.posts.filter(function (p) { return p.status === 'rascunho'; }); save(); route(); return k; }
    if (d.act === 'menu') { document.body.classList.toggle('menu'); return; }
    if (d.act === 'pvtoggle') { var md = $('.modal'); if (md) md.classList.toggle('pvon'); return; }
    if (d.act === 'create') { document.body.classList.remove('menu'); return openCreate(); }
    if (d.act === 'connect') { location.hash = '#conexoes'; document.body.classList.remove('menu'); return; }
    if (d.go) { location.hash = '#' + d.go; return; }
    if (d.connect) return connect(d.connect);
    if (d.igok !== undefined) { t.disabled = true; return connect('instagram', true); }
    if (d.disc) { if (S.api && engineOnline) api('/accounts/' + d.disc, { method: 'DELETE' }).catch(function () {}); S.accounts = S.accounts.filter(function (a) { return a.id !== d.disc; }); save(); route(); toast('Conta desconectada'); return; }
    if (d.pt) { postTab = d.pt; return renderPosts(); }
    if (d.pv) { postView = d.pv; return renderPosts(); }
    if (d.act === 'csv') { var rows = [['data', 'status', 'contas', 'legenda', 'link']].concat(S.posts.map(function (p) { return [p.when || p.created, p.status, p.accounts.map(function (id) { var a = acc(id); return a ? a.handle : id; }).join(' '), (p.caption || '').replace(/\n/g, ' '), p.link || '']; })); var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'jzhub-publicacoes.csv'; a.click(); return; }
    if (d.retry) { t.disabled = true; api('/posts/' + d.retry + '/retry', { method: 'POST' }).then(function () { toast('Vai tentar de novo em até 1 minuto'); checkEngine(); }).catch(function (e) { toast('Erro: ' + e.message); }); return; }
    if (d.act === 'igadd') {
      var v = ($('#igids') || {}).value || '';
      t.disabled = true;
      api('/instagram/add', { method: 'POST', body: JSON.stringify({ ids: v }) }).then(function (r) {
        if (r.ok && r.ok.length) { igPend = false; toast('Conectadas: ' + r.ok.join(', ')); }
        if (r.fail && r.fail.length) { lastErr = r.fail.join(' · '); }
        checkEngine(); route();
      }).catch(function (e) { lastErr = e.message; route(); });
      return;
    }
    if (d.act === 'clearerr') { lastErr = ''; return route(); }
    if (d.edit) return editDraft(d.edit);
    if (d.del) {
      if (!t.classList.contains('sure')) { t.classList.add('sure'); t.textContent = 'Confirmar'; setTimeout(function () { if (t.isConnected) { t.classList.remove('sure'); t.textContent = 'Excluir'; } }, 3000); return; }
      var dp = S.posts.find(function (x) { return x.id === d.del; });
      if (dp && dp.jobs && S.api && engineOnline) api('/posts/' + d.del, { method: 'DELETE' }).catch(function () {});
      S.posts = S.posts.filter(function (x) { return x.id !== d.del; }); save(); route(); toast('Post excluído do JZ Hub'); return;
    }
    if (d.act === 'genkeys') {
      var ak = b64(rnd(24)).replace(/[+/=]/g, function (c) { return { '+': 'x', '/': 'y', '=': '' }[c]; });
      var ek = b64(rnd(32));
      S.apiKey = ak; save(); var kf = $('#cfgKey'); if (kf) kf.value = ak;
      $('#keys').innerHTML = [['ACCESS_KEY', ak], ['ENC_KEY', ek]].map(function (k) { return '<label class="field">' + k[0] + '<div style="display:flex;gap:6px"><input readonly value="' + k[1] + '" style="flex:1"><button class="btn" data-copy="' + k[1] + '">Copiar</button></div></label>'; }).join('') + '<p class="note" style="margin:0">Guarde o ENC_KEY só no Cloudflare. Se perder, basta conectar as contas de novo.</p>';
      return;
    }
    if (d.copy) { (navigator.clipboard ? navigator.clipboard.writeText(d.copy) : Promise.reject()).then(function () { toast('Copiado'); }).catch(function () { toast('Selecione e copie manualmente'); }); return; }
    if (d.act === 'savecfg') { S.api = $('#cfgApi').value.trim(); S.apiKey = $('#cfgKey').value.trim(); save(); toast('Configuração salva'); checkEngine(); return renderConfig(); }
    if (!draft) return;
    if (d.pick) { var i = draft.accounts.indexOf(d.pick); if (i > -1) draft.accounts.splice(i, 1); else draft.accounts.push(d.pick); var a2 = acc(d.pick); if (a2 && i === -1) draft.preview = a2.net; return renderCreate(); }
    if (d.step) { if (t.disabled) return; draft.step = +d.step; return renderCreate(); }
    if (d.pvw) { draft.preview = d.pvw; return renderCreate(); }
    if (d.priv) { if (t.disabled) return; draft.opts.tiktok.privacy = d.priv; return renderCreate(); }
    if (d.tt) { var o = draft.opts.tiktok; o[d.tt] = !o[d.tt]; if (d.tt === 'commercial' && !o.commercial) { o.yourBrand = false; o.branded = false; } return renderCreate(); }
    if (d.igfeed !== undefined) { draft.opts.instagram.feed = !draft.opts.instagram.feed; return renderCreate(); }
    if (d.act === 'next') { draft.step = 2; return renderCreate(); }
    if (d.act === 'savedraft') { if (draft.video && draft.video.xhr) { toast('Espere o vídeo terminar de subir'); return; } return finishPost('rascunho'); }
    if (d.act === 'schedule') { if (t.disabled) return; return finishPost('programado'); }
  });
  document.addEventListener('change', function (e) {
    var c = e.target.closest('[data-ttc]'); if (!c || !draft) return;
    var o = draft.opts.tiktok; o[c.dataset.ttc] = c.checked;
    if (c.dataset.ttc === 'branded' && c.checked && o.privacy === 'SELF_ONLY') o.privacy = null;
    renderCreate();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && layer.innerHTML) closeModal(); });

  var intro = document.getElementById('intro');
  var appEl = document.querySelector('.app');
  function endIntro() { if (!intro) return; intro.remove(); intro = null; appEl.classList.add('enter'); setTimeout(function () { appEl.classList.remove('enter'); }, 1200); }
  if (intro) { intro.addEventListener('click', endIntro); intro.addEventListener('animationend', function (e) { if (e.animationName === 'introOut') endIntro(); }); }
  (function () {
    var lm = location.hash.match(/^#login=([0-9a-f]{72})$/);
    if (lm) { S.apiKey = lm[1]; if (!S.api) S.api = MOTOR; save(); history.replaceState(null, '', location.pathname + '#inicio'); setTimeout(function () { toast('Bem-vindo, João'); }, 3200); }
    var q = new URLSearchParams(location.search);
    if (q.get('loginerro')) { loginErr = q.get('loginerro'); history.replaceState(null, '', location.pathname + '#inicio'); }
    if (q.get('ok')) setTimeout(function () { toast('Conta conectada: ' + q.get('ok')); }, 3200);
    if (q.get('erro')) { lastErr = q.get('erro'); setTimeout(function () { toast('Erro ao conectar. Veja o motivo em Conexões.'); }, 3200); }
    if (q.get('pend') === 'instagram') { igPend = true; setTimeout(function () { toast('Meta liberada. Falta informar as contas do Instagram.'); }, 3200); }
    if (q.get('ok') || q.get('erro') || q.get('pend')) history.replaceState(null, '', location.pathname + location.hash);
  })();
  route();
  checkEngine();
  setInterval(function () { if (S.api && S.apiKey && !layer.innerHTML && activeCount()) checkEngine(); }, 10000);
  setInterval(function () { if (S.api && S.apiKey && !layer.innerHTML) checkEngine(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.apiKey) checkEngine(); });
})();
