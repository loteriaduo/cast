/*
 * Lotería Duo — Google Cast Custom Web Receiver.
 *
 * The phone runs the game; this page only shows it. The phone sends JSON messages on the
 * namespace below (see README.md for the full protocol):
 *   hello  — deck, caller, language, layout (sent on every connect / resume)
 *   state  — current card, called cards, status (sent on every change)
 *   image  — chunks of a custom-deck picture the TV can't download itself
 * The TV answers with `ready` and `need` (pictures it is missing).
 *
 * Open with ?demo in a normal browser to preview without a Chromecast.
 */
(function () {
  'use strict';

  var NS = 'urn:x-cast:com.loteriaduo.game';
  var PROTOCOL = 1;

  var T = {
    es: {
      idleHint: 'Abre Lotería Duo en tu teléfono y toca el ícono de transmitir.',
      idleHint2: 'Open Lotería Duo on your phone and tap the Cast icon.',
      ready: '¡Listos para jugar!', waitingFirst: 'Esperando la primera carta…',
      recent: 'Últimas cartas', called: 'Cartas que ya salieron', paused: 'En pausa',
      ended: 'Juego terminado', reconnecting: 'Reconectando con el teléfono…',
      cardOf: function (a, b) { return 'Carta ' + a + ' de ' + b; },
      endedText: function (n) { return n === 1 ? 'Salió 1 carta.' : 'Salieron ' + n + ' cartas.'; },
      auto: function (s) { return 'Automático · ' + s + ' s'; },
      caller: function (n) { return 'Canta: ' + n; },
      noName: '¡Tenemos ganador!',
      joinTitle: '¡Únete desde tu teléfono!', step1: 'Abre la cámara y apunta a este código', step2: 'Escribe tu nombre y elige tu personaje', step3: 'Toca Unirme. ¡Listo!',
      says: function (n) { return '¡' + n + ' dice Lotería!'; }, sayMany: function (n) { return '¡' + n + ' dicen Lotería!'; }, and: 'y',
      checking: 'Revisando su tabla…', checkingMany: 'Revisando sus tablas…',
      falseT: 'Falsa alarma', falseS: function (n) { return 'A ' + n + ' le faltó una carta. ¡El juego sigue!'; },
      voteK: function (n) { return n + ' tienen Lotería'; }, voteT: '¿Desempate o dividir el pozo?',
      voteTie: 'Desempate', voteSplit: 'Dividir', voting: 'Votando…',
      potLine: function (p) { return 'Pozo: ' + p.total + ' · Dividido: ' + p.each + ' cada uno'; },
      turnOf: function (n, s) { return n + ' está eligiendo desde su teléfono · ' + s + ' s'; },
      joinAlt: function (h, c) { return 'o entra a ' + h + ' con el código ' + c; },
      liveN: function (n) { return n === 1 ? '1 jugador en vivo' : n + ' jugadores en vivo'; },
      calledHistory: 'Cartas cantadas', latest: 'Última', calledTab: 'Cantadas', restTab: 'Faltan',
      ofCalled: function (n) { return 'de ' + n + ' cantadas'; }, spotK: 'El anfitrión abrió esta carta',
      searching: function (q) { return 'Buscando "' + q + '"'; }, notYet: 'Todavía no sale',
      wasNth: function (n) { return 'Sí salió · fue la ' + n + 'ª'; },
      calledNth: function (n, c) { return 'Salió en el lugar ' + n + ' de ' + c; },
      tieTitle: 'Desempate', tieSub: 'Gana la carta más alta', tieEach: 'Cada jugador elige una carta',
      tieAll: '¡Todos eligieron!', tieTop: 'Más alta', decTie: '¡Desempate!', decSplit: '¡Dividen el bote!', decShare: 'Comparten el premio',
      decEach: function (e) { return e + ' para cada uno'; },
      inPlay: function (n) { return n + (n === 1 ? ' tabla en juego' : ' tablas en juego'); }, perBoard: function (p) { return p + ' por tabla'; }, tieReveal: '¡Todos eligieron! A ver cuál es la más alta…',
      tieWho: function (n) { return n + ' empataron · gana la carta más alta'; },
      tieNext: function (n) { return n + ', elige una carta'; },
      tiePicked: function (a, b) { return a + ' de ' + b + ' eligieron'; },
      tieWins: function (n) { return '¡Gana ' + n + '!'; },
      tieWinSub: function (name, num) { return 'Carta más alta: ' + name + ' (#' + num + ')'; },
    },
    en: {
      idleHint: 'Open Lotería Duo on your phone and tap the Cast icon.',
      idleHint2: 'Abre Lotería Duo en tu teléfono y toca el ícono de transmitir.',
      ready: 'Ready to play!', waitingFirst: 'Waiting for the first card…',
      recent: 'Recent cards', called: 'Cards called', paused: 'Paused',
      ended: 'Game over', reconnecting: 'Reconnecting to the phone…',
      cardOf: function (a, b) { return 'Card ' + a + ' of ' + b; },
      endedText: function (n) { return n === 1 ? '1 card was called.' : n + ' cards were called.'; },
      auto: function (s) { return 'Auto · ' + s + 's'; },
      caller: function (n) { return 'Caller: ' + n; },
      noName: 'We have a winner!',
      joinTitle: 'Join from your phone!', step1: 'Open your camera and point it at this code', step2: 'Type your name and pick a character', step3: 'Tap Join. Done!',
      says: function (n) { return n + ' says ¡Lotería!'; }, sayMany: function (n) { return n + ' say ¡Lotería!'; }, and: 'and',
      checking: 'Checking their tabla…', checkingMany: 'Checking their tablas…',
      falseT: 'False alarm', falseS: function (n) { return n + ' was missing a card. The game goes on!'; },
      voteK: function (n) { return n + ' have Lotería'; }, voteT: 'Tie breaker or split the pot?',
      voteTie: 'Tie breaker', voteSplit: 'Split', voting: 'Voting…',
      potLine: function (p) { return 'Pot: ' + p.total + ' · Split: ' + p.each + ' each'; },
      turnOf: function (n, s) { return n + ' is picking on their phone · ' + s + 's'; },
      joinAlt: function (h, c) { return 'or go to ' + h + ' and enter ' + c; },
      liveN: function (n) { return n === 1 ? '1 live player' : n + ' live players'; },
      calledHistory: 'Called cards', latest: 'Latest', calledTab: 'Called', restTab: 'Not called yet',
      ofCalled: function (n) { return 'of ' + n + ' called'; }, spotK: 'The host opened this card',
      searching: function (q) { return 'Searching "' + q + '"'; }, notYet: 'Not called yet',
      wasNth: function (n) { return 'Called · it was card ' + n + ' to come out'; },
      calledNth: function (n, c) { return 'Called ' + n + ' of ' + c; },
      tieTitle: 'Tie Breaker', tieSub: 'Highest card wins', tieEach: 'Each player picks a card',
      tieAll: 'Everyone picked!', tieTop: 'Highest', decTie: 'Tie breaker!', decSplit: 'They split the pot!', decShare: 'They share the prize',
      decEach: function (e) { return e + ' each'; },
      inPlay: function (n) { return n + (n === 1 ? ' board in play' : ' boards in play'); }, perBoard: function (p) { return p + ' per board'; }, tieReveal: 'Everyone picked! Finding the highest card…',
      tieWho: function (n) { return n + ' are tied · highest card wins'; },
      tieNext: function (n) { return n + ', pick a card'; },
      tiePicked: function (a, b) { return a + ' of ' + b + ' picked'; },
      tieWins: function (n) { return n + ' wins!'; },
      tieWinSub: function (name, num) { return 'Highest card: ' + name + ' (#' + num + ')'; },
    },
  };

  // ---------------------------------------------------------------- state
  var S = {
    lang: 'es',            // UI language
    names: 'both',         // which card names to show: 'es' | 'en' | 'both'
    layout: 'history',     // 'history' (default) | 'card' (card only)
    look: null,            // what the host is looking at in History: { kind: 'search'|'card', id, order, q }
    deck: null,            // { id, name, type, cards: [{ id, es, en, img }] }
    caller: null,          // { name }
    status: 'idle',        // 'idle' | 'ready' | 'playing' | 'paused' | 'ended' | 'winner'
    sid: null,             // game session id (resets sequence numbers)
    seq: -1,
    current: null,         // card id
    called: [],            // card ids in order
    total: 0,
    auto: null,            // { on, secs }
    winners: [],
    join: null,            // live game: { code, url, count } (players join from their phones)
    tie: null,             // Tie Breaker round: { phase, picks: [{ id, who, top, ch }], winner, next, turn }
    live: null,            // live game: { roster, claims, vote, result } (players, ¡Lotería! calls, vote, false alarm)
    connected: false,
  };
  var CH = window.LD_CHARS || { chars: {} };
  /** A player's character on its round tile (first letter of the name when there is none). */
  function avHtml(ch, name, cls) {
    var c = ch && CH.chars[ch];
    return '<span class="av' + (cls ? ' ' + cls : '') + '">' + (c ? c.svg : '<b>' + escapeAttr((String(name || '?').trim()[0] || '?').toUpperCase()) + '</b>') + '</span>';
  }
  function andList(names) { return names.length <= 1 ? names.join('') : names.slice(0, -1).join(', ') + ' ' + t().and + ' ' + names[names.length - 1]; }
  function liveRoster() { return (S.live && S.live.roster) || []; }
  var images = {};   // card id -> image URL (blob: or https:)
  var parts = {};    // card id -> { got, parts, chunks[] }
  var lastShown = null;

  var $ = function (id) { return document.getElementById(id); };
  var app = $('app');

  function t() { return T[S.lang] || T.es; }

  function cardById(id) {
    if (!S.deck) return null;
    for (var i = 0; i < S.deck.cards.length; i++) if (S.deck.cards[i].id === id) return S.deck.cards[i];
    return null;
  }
  function indexOfCard(id) {
    if (!S.deck) return -1;
    for (var i = 0; i < S.deck.cards.length; i++) if (S.deck.cards[i].id === id) return i;
    return -1;
  }

  /** Where to load a card's picture from: bundled Classic art, a cloud URL, or a picture the phone sent. */
  function imgFor(card, thumb) {
    if (!card) return 'img/brand/rooster.png';
    if (card.img === 'classic') return 'img/classic/' + (thumb ? 'thumb' : 'full') + '/' + card.id + '.jpg';
    if (card.img) return card.img;
    return images[card.id] || '';
  }

  function namesFor(card) {
    if (!card) return { main: '', sub: '' };
    var es = card.es || card.en || '', en = card.en || card.es || '';
    if (S.names === 'en') return { main: en, sub: '' };
    if (S.names === 'es') return { main: es, sub: '' };
    // both: the app's language first
    var first = S.lang === 'en' ? en : es, second = S.lang === 'en' ? es : en;
    return { main: first, sub: second !== first ? second : '' };
  }

  // ---------------------------------------------------------------- render
  function applyStrings() {
    var nodes = document.querySelectorAll('[data-t]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-t');
      if (typeof t()[k] === 'string') nodes[i].textContent = t()[k];
    }
    document.documentElement.lang = S.lang;
  }

  function screenFor() {
    if (!S.connected && S.status === 'idle') return 'idle';
    if (S.status === 'tie' && S.tie && S.deck) return 'tie';
    if (S.status === 'winner') return 'winner';
    if (S.status === 'ended') return 'ended';
    // No card yet (also from older app builds that said "playing" before the first card showed).
    if (S.status === 'idle' || S.current == null || !S.deck) return S.deck ? (S.join ? 'invite' : 'ready') : 'idle';
    return 'game';
  }

  function render() {
    applyStrings();
    var screen = screenFor();
    app.className = 'screen-' + screen + ' layout-' + S.layout + ' deck-' + (S.deck && S.deck.type === 'custom' ? 'custom' : 'official') +
      (S.status === 'paused' ? ' paused' : '') +
      (S.join ? ' has-join' : '') +
      (screen === 'tie' && S.tie.phase === 'done' ? ' tie-done' : '') +
      (!S.connected && S.status !== 'idle' ? ' offline' : '');

    if (screen === 'ready') {
      $('readyDeck').textContent = S.deck ? S.deck.name : '';
      $('readyCaller').textContent = S.caller && S.caller.name ? t().caller(S.caller.name) : '';
    }
    if (screen === 'ended') {
      $('endedText').textContent = t().endedText(S.called.length);
    }
    if (screen === 'winner') {
      // "Winner"/"Ganador" means nobody was named: celebrate without a name.
      var named = (S.winners || []).filter(function (n) { return n && !/^(winner|ganador|manual winner)$/i.test(String(n).trim()); });
      $('winnerNames').textContent = named.length ? named.join(' · ') : t().noName;
      var faces = '';
      named.forEach(function (n) {
        var p = liveRoster().filter(function (x) { return String(x.name).toLowerCase() === String(n).toLowerCase(); })[0];
        if (p) faces += avHtml(p.ch, p.name);
      });
      if ($('winnerFaces').innerHTML !== faces) $('winnerFaces').innerHTML = faces;
      $('winnerRooster').style.display = faces ? 'none' : '';
      startConfetti('confetti');
    } else {
      stopConfetti('confetti');
    }
    renderJoin(screen);
    renderLive(screen);
    if (screen === 'game') renderGame();
    if (screen === 'tie') renderTie(); else stopConfetti('tieConfetti');
  }

  // ---------------------------------------------------------------- live game QR
  var qrFor = '';
  /** QR (SVG, high error correction) with the Lotería Duo logo in the middle. */
  function qrSvg(url) {
    var q = qrcode(0, 'H'); q.addData(url); q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" shape-rendering="crispEdges"><path d="' + d + '" fill="#0F0A1F"/></svg>' +
      '<span class="qr-logo"><img src="img/brand/logo-face.png" alt=""></span>';
  }
  function renderJoin(screen) {
    var j = S.join;
    if (!j || !j.url) return;
    if (qrFor !== j.url && window.qrcode) {
      var svg = qrSvg(j.url);
      $('inviteQr').innerHTML = svg; $('stripQr').innerHTML = svg;
      qrFor = j.url;
    }
    var hostName = String(j.url).replace(/^https?:\/\//, '').split(/[/?]/)[0];
    $('inviteAlt').textContent = t().joinAlt(hostName, j.code);
    $('stripAlt').textContent = t().joinAlt(hostName, j.code);
    $('inviteCount').textContent = t().liveN(j.count || 0);
    $('stripCount').textContent = t().liveN(j.count || 0);
    // Who joined: everyone on the invite screen (the newest pops in), the first few in the strip.
    var r = liveRoster(), chips = '';
    r.forEach(function (p, i) { chips += '<span class="ichip' + (i === r.length - 1 && r.length > 1 ? ' pop' : '') + '" data-k="' + escapeAttr(p.id) + '">' + avHtml(p.ch, p.name) + escapeAttr(p.name || '?') + (p.boards ? '<em>×' + p.boards + '</em>' : '') + '</span>'; });
    // Boards in play and the pot (when the host keeps one).
    var pot = S.live && S.live.pot;
    var potHtml = pot && pot.boards ? escapeAttr(t().inPlay(pot.boards)) + (pot.total ? ' · <em>' + escapeAttr(pot.total) + '</em> <small>' + escapeAttr(t().perBoard(pot.perBoard)) + '</small>' : '') : '';
    $('invitePot').classList.toggle('hidden', !potHtml); $('stripPot').classList.toggle('hidden', !potHtml);
    if ($('invitePot').innerHTML !== potHtml) $('invitePot').innerHTML = potHtml;
    var stripHtml = pot && pot.boards ? escapeAttr(t().inPlay(pot.boards)) + (pot.total ? ' · <em>' + escapeAttr(pot.total) + '</em>' : '') : '';
    if ($('stripPot').innerHTML !== stripHtml) $('stripPot').innerHTML = stripHtml;
    if ($('inviteChips').getAttribute('data-h') !== chips) { $('inviteChips').innerHTML = chips; $('inviteChips').setAttribute('data-h', chips); }
    var stack = r.slice(0, 6).map(function (p) { return avHtml(p.ch, p.name); }).join('') + (r.length > 6 ? '<span class="av more"><b>+' + (r.length - 6) + '</b></span>' : '');
    if ($('stripStack').innerHTML !== stack) $('stripStack').innerHTML = stack;
    $('inviteDeck').textContent = (S.deck ? S.deck.name : '') + (S.caller && S.caller.name ? ' · ' + S.caller.name : '');
  }

  /** ¡Lotería! calls and false alarms (a big card over the game), and the tie-or-split vote. */
  function renderLive(screen) {
    var L = S.live || {}, claims = L.claims || [], r = L.result, vote = L.vote;
    var html = '', cls = '';
    var onGame = screen === 'game' || screen === 'invite';
    if (onGame && vote) {
      html = '';
    } else if (onGame && claims.length) {
      var names = claims.map(function (c) { return c.name || '?'; });
      html = '<div class="lp-faces">' + claims.slice(0, 3).map(function (c) { return avHtml(c.ch, c.name); }).join('') + '</div>' +
        '<div><div class="lp-t">' + escapeAttr(claims.length > 1 ? t().sayMany(andList(names)) : t().says(names[0])) + '</div><div class="lp-s">' + escapeAttr(claims.length > 1 ? t().checkingMany : t().checking) + '</div></div>';
    } else if (onGame && r && r.kind === 'false') {
      cls = ' soft';
      html = '<div class="lp-faces">' + r.ids.slice(0, 3).map(function (id, i) {
        var p = liveRoster().filter(function (x) { return x.id === id; })[0];
        return avHtml(p ? p.ch : null, r.names[i]);
      }).join('') + '</div><div><div class="lp-t">' + escapeAttr(t().falseT) + '</div><div class="lp-s">' + escapeAttr(t().falseS(andList(r.names.map(function (n) { return n || '?'; })))) + '</div></div>';
    }
    var pop = $('livePop');
    if (pop.getAttribute('data-h') !== html + cls) { pop.innerHTML = html; pop.setAttribute('data-h', html + cls); pop.className = 'livepop' + cls + (html ? ' on' : ''); }

    var vo = $('voteOv'), vh = '';
    if (onGame && vote) {
      var who = vote.ids.map(function (id, i) {
        var v = vote.votes && vote.votes[id];
        return '<div class="vp">' + avHtml(vote.chs[i], vote.names[i]) + '<b>' + escapeAttr(vote.names[i] || '?') + '</b>' +
          '<span class="vv ' + (v || 'wait') + '">' + escapeAttr(v === 'split' ? t().voteSplit : v === 'tie' ? t().voteTie : t().voting) + '</span></div>';
      }).join('<div class="vs">vs.</div>');
      vh = '<div class="vk">' + escapeAttr(t().voteK(andList(vote.names))) + '</div><h1>' + escapeAttr(t().voteT) + '</h1><div class="vrow">' + who + '</div>' +
        (vote.pot ? '<p class="vpot">' + escapeAttr(t().potLine(vote.pot)) + '</p>' : '');
    }
    // The host's decision for a tie (tie breaker or split), big for a few seconds over any screen.
    var d = L.decision;
    if (d && Date.now() - d.at < 4500) {
      var faces = d.ids.map(function (id, i) { return '<div class="vp">' + avHtml(d.chs[i], d.names[i]) + '<b>' + escapeAttr(d.names[i] || '?') + '</b></div>'; }).join('');
      vh = '<div class="vk">' + escapeAttr(andList(d.names.map(function (n) { return n || '?'; }))) + '</div><h1>' + escapeAttr(d.kind === 'tie' ? t().decTie : t().decSplit) + '</h1><div class="vrow">' + faces + '</div>' +
        '<p class="vpot">' + escapeAttr(d.kind === 'tie' ? t().tieSub : (d.each ? t().decEach(d.each) : t().decShare)) + '</p>';
      clearTimeout(decideTick); decideTick = setTimeout(render, Math.max(50, 4500 - (Date.now() - d.at)) + 30);
    }
    if (vo.getAttribute('data-h') !== vh) { vo.innerHTML = vh; vo.setAttribute('data-h', vh); vo.className = 'voteov' + (vh ? ' on' : ''); }
  }
  var decideTick = null;

  /** Older apps send 'card-board' or 'board': both are now the History view. */
  function layoutOf(l) { return l === 'card' ? 'card' : 'history'; }

  function renderGame() {
    if (S.layout === 'history') renderHist(); else renderCardOnly();
    renderLook();
  }

  function renderCardOnly() {
    var card = cardById(S.current);
    var total = S.total || (S.deck ? S.deck.cards.length : 0);
    var n = S.called.length;

    $('deckName').textContent = S.deck ? S.deck.name : '';
    $('callerName').textContent = S.caller && S.caller.name ? S.caller.name : '';
    var nm = namesFor(card);
    $('nameMain').textContent = nm.main;
    $('nameMain').className = 'name-main' + (nm.main.length > 18 ? ' long' : '');
    $('nameSub').textContent = nm.sub;
    // Official decks use the traditional card number; custom decks number cards in deck order.
    $('cardNum').textContent = card ? String(S.deck.type === 'custom' ? indexOfCard(card.id) + 1 : card.id) : '';
    $('cardNum').style.display = card ? '' : 'none';
    $('nameNum').textContent = card ? '#' + $('cardNum').textContent : '';
    $('progressText').textContent = t().cardOf(Math.max(n, card ? 1 : 0), total);
    $('autoText').textContent = S.auto && S.auto.on && S.status === 'playing' ? t().auto(S.auto.secs) : '';
    $('progressFill').style.width = (total ? Math.min(100, (n / total) * 100) : 0) + '%';

    // Big card (flip only when the card changes)
    var img = $('cardImg');
    var src = imgFor(card, false);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    if (lastShown !== S.current) {
      var el = $('card');
      el.classList.remove('flip');
      void el.offsetWidth; // restart the animation
      el.classList.add('flip');
      lastShown = S.current;
    }

  }

  /** Card number as printed: official decks use the card's number, custom decks their deck order. */
  function numFor(card) {
    if (!card) return '';
    return String(S.deck && S.deck.type === 'custom' ? indexOfCard(card.id) + 1 : card.id);
  }

  /** px per "u" (1% of the 16:9 frame width), the unit the stylesheet uses. */
  function unit() {
    // Same as --u in styles.css: 1% of the widest 16:9 box inside the safe edges.
    var W = app.clientWidth, H = app.clientHeight;
    return Math.min((W - 2 * W * 0.035) / 100, (H - 2 * H * 0.04) * 0.017778) || 10;
  }

  /**
   * Picks the column count that makes n tiles as big as possible inside the grid's box
   * (its .fit-area parent), so every tile is always on screen. ratio = picture height / width;
   * extra = px under each picture (a name line); cap = largest tile width in px.
   * Returns the tile width in px.
   */
  function fitGrid(grid, n, ratio, extra, gap, cap) {
    var box = grid.parentNode;
    var W = box.clientWidth, H = box.clientHeight;
    if (!n || !W || !H) return 0;
    var best = 0, bestCols = 1;
    for (var cols = 1; cols <= n; cols++) {
      var rows = Math.ceil(n / cols);
      var byW = (W - gap * (cols - 1)) / cols;
      var byH = ((H - gap * (rows - 1)) / rows - extra) / ratio;
      var w = Math.min(byW, byH, cap);
      if (w > best + 0.5) { best = w; bestCols = cols; }
    }
    best = Math.max(0, Math.floor(best));
    grid.style.gridTemplateColumns = 'repeat(' + bestCols + ', ' + best + 'px)';
    grid.style.gap = gap + 'px';
    return best;
  }

  // ---------------------------------------------------------------- History view
  var tiles = {};    // card id -> tile element (moved between the two grids, so pictures never reload)
  var histFlip = null;

  function tileFor(card) {
    var el = tiles[card.id];
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      el.innerHTML = '<div class="f"><img alt=""><span class="ph"></span></div><span class="o"></span><span class="tag"></span>';
      el.querySelector('.ph').textContent = numFor(card);
      tiles[card.id] = el;
    }
    var img = el.querySelector('img'), src = imgFor(card, true);
    if (src && img.getAttribute('src') !== src) { img.setAttribute('src', src); el.classList.add('has-img'); }
    return el;
  }

  /**
   * Largest tile size so both grids (called on top, not called below; each wraps on its own)
   * fit the right column. Returns { w, cols } in px.
   */
  function fitTwo(nA, nB, W, H, gap, head, between) {
    var best = { w: 0, cols: 1 };
    for (var cols = 3; cols <= 24; cols++) {
      var w = (W - gap * (cols - 1)) / cols, h = w / 0.7;
      var rA = Math.max(1, Math.ceil(nA / cols)), rB = nB ? Math.ceil(nB / cols) : 0;
      var total = head + rA * h + (rA - 1) * gap + (nB ? between + head + rB * h + (rB - 1) * gap : 0);
      if (total <= H && w > best.w) best = { w: Math.floor(w), cols: cols };
    }
    return best;
  }

  function renderHist() {
    var card = cardById(S.current);
    var total = S.total || (S.deck ? S.deck.cards.length : 0);
    var n = S.called.length;
    $('hDeck').textContent = S.deck ? S.deck.name : '';
    $('hCaller').textContent = S.caller && S.caller.name ? S.caller.name : '';
    var nm = namesFor(card);
    $('hName').textContent = nm.main;
    $('hName').className = 'h-name' + (nm.main.length > 14 ? ' long' : '');
    $('hSub').textContent = nm.sub;
    $('hNum').textContent = card ? '#' + numFor(card) : '';
    $('hCardNum').textContent = card ? numFor(card) : '';
    $('hCount').textContent = String(n);
    $('hOf').textContent = t().ofCalled(total);
    $('hAuto').textContent = S.auto && S.auto.on && S.status === 'playing' ? t().auto(S.auto.secs) : '';
    $('hFill').style.width = (total ? Math.min(100, (n / total) * 100) : 0) + '%';
    var img = $('hImg'), src = imgFor(card, false);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    if (histFlip !== S.current) {
      var el = $('hCard');
      el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
      histFlip = S.current;
    }

    // Called (newest first) and not called yet (deck order). Together they are the whole deck,
    // so the tiles keep the same size all game; a card just moves up when it's called.
    var calledSet = {}, newest = S.called.slice().reverse(), rest = [];
    for (var i = 0; i < S.called.length; i++) calledSet[S.called[i]] = true;
    S.deck.cards.forEach(function (c) { if (!calledSet[c.id]) rest.push(c); });
    $('hCalledN').textContent = String(newest.length);
    $('hRestN').textContent = String(rest.length);
    $('hRestSec').style.display = rest.length ? '' : 'none';

    var u = unit(), right = $('hRight');
    var head = $('hCalledLabel').offsetHeight + u * 0.7;
    var f = fitTwo(Math.max(1, newest.length), rest.length, right.clientWidth, right.clientHeight, u * 0.62, head, u * 1.25);
    var cols = 'repeat(' + f.cols + ', ' + f.w + 'px)';
    [$('hCalled'), $('hRest')].forEach(function (g) { g.style.gridTemplateColumns = cols; g.style.gap = (u * 0.62) + 'px'; g.style.setProperty('--tile', f.w + 'px'); });

    var hit = S.look && S.look.kind === 'search' ? S.look.id : null;
    var gC = $('hCalled'), gR = $('hRest');
    newest.forEach(function (id, k) {
      var c = cardById(id); if (!c) return;
      var el = tileFor(c);
      el.classList.add('on');
      el.classList.toggle('latest', k === 0);
      el.classList.toggle('ring', hit === id);
      el.querySelector('.o').textContent = String(newest.length - k);
      el.querySelector('.tag').textContent = k === 0 ? t().latest : '';
      if (gC.children[k] !== el) gC.insertBefore(el, gC.children[k] || null);
    });
    while (gC.children.length > newest.length) gR.appendChild(gC.lastChild);
    rest.forEach(function (c, k) {
      var el = tileFor(c);
      el.classList.remove('on', 'latest');
      el.classList.toggle('ring', hit === c.id);
      el.querySelector('.o').textContent = '';
      el.querySelector('.tag').textContent = '';
      if (gR.children[k] !== el) gR.insertBefore(el, gR.children[k] || null);
    });
    while (gR.children.length > rest.length) gR.removeChild(gR.lastChild);
  }

  /** What the host is looking at in History on the phone: a search answer or one card, big. */
  function renderLook() {
    var look = S.look, c = look && look.id != null ? cardById(look.id) : null;
    var showAns = !!(look && look.kind === 'search' && c);
    var showSpot = !!(look && look.kind === 'card' && c);
    app.classList.toggle('look-ans', showAns);
    app.classList.toggle('look-spot', showSpot);
    if (!c) return;
    var order = S.called.indexOf(c.id) + 1, nm = namesFor(c);
    if (showAns) {
      $('ansImg').setAttribute('src', imgFor(c, true));
      $('ansQ').textContent = t().searching(look.q || '');
      $('ansName').textContent = nm.main;
      $('ansNum').textContent = '#' + numFor(c);
      $('ansR').textContent = order ? t().wasNth(order) : t().notYet;
      $('answer').classList.toggle('no', !order);
      $('ansDot').innerHTML = order ? ICON_CHECK : ICON_X;
    }
    if (showSpot) {
      var src = imgFor(c, false);
      if ($('spotImg').getAttribute('src') !== src) $('spotImg').setAttribute('src', src);
      $('spotName').textContent = nm.main;
      $('spotSub').textContent = (nm.sub ? nm.sub + ' · ' : '') + '#' + numFor(c);
      $('spotR').innerHTML = (order ? ICON_CHECK_TEAL : ICON_X_CORAL) + '<span></span>';
      $('spotR').lastChild.textContent = order ? t().calledNth(order, S.called.length) : t().notYet;
      $('spot').classList.toggle('no', !order);
    }
  }
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#062B2B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_CHECK_TEAL = ICON_CHECK.replace('#062B2B', '#14B8B8');
  var ICON_X_CORAL = ICON_X.replace('#fff', '#F2685C');

  /** Tie Breaker: face-down cards, each player's flip, the highest card, then the winner. */
  function renderTie() {
    var tie = S.tie, picks = tie.picks || [];
    var up = picks.filter(function (p) { return p.id != null; }).length;
    var status = '';
    if (tie.phase === 'pick') status = (tie.next ? t().tieNext(tie.next) : t().tieEach) + (up ? '  ·  ' + t().tiePicked(up, picks.length) : '');
    else status = tie.phase === 'reveal' ? t().tieReveal : t().tieAll;
    // Who is tied, so the whole room knows what's going on.
    var tied = (tie.players || []).map(function (p) { return p.name; }).filter(Boolean);
    $('tieSubLine').textContent = tied.length >= 2 ? t().tieWho(andList(tied)) : t().tieSub;
    // Live game: the player picks on their own phone.
    if (tie.phase === 'pick' && tie.turn) {
      status = t().turnOf(tie.turn.name, Math.max(0, Math.ceil(((tie.turn.endsAt || 0) - Date.now()) / 1000)));
      clearTimeout(tieTick); tieTick = setTimeout(function () { if (S.status === 'tie') renderTie(); }, 1000);
    }
    $('tieStatus').textContent = status;

    var grid = $('tieGrid');
    var u = unit();
    var key = [S.deck.id, S.lang, grid.parentNode.clientWidth, grid.parentNode.clientHeight, JSON.stringify(picks),
      picks.map(function (p) { return p.id != null ? imgFor(cardById(p.id), false) : ''; }).join('|')].join(';');
    if (key === tieKey) { renderTieWin(tie); return; }
    tieKey = key;
    var w = fitGrid(grid, picks.length, 1.43, u * 3, u * 1.4, u * 17);
    grid.style.setProperty('--tile', w + 'px');
    var html = '';
    for (var i = 0; i < picks.length; i++) {
      var p = picks[i], c = p.id != null ? cardById(p.id) : null;
      // Only a card that just flipped plays the flip animation.
      var fresh = c && !tieSeen[i + ':' + p.id];
      if (c) tieSeen[i + ':' + p.id] = true;
      html += '<div class="ttile' + (c ? ' up' : '') + (fresh ? ' fresh' : '') + (p.top ? ' top' : '') + '">' +
        '<div class="frame">' + (c ? '<img src="' + escapeAttr(imgFor(c, false)) + '" alt="">' : '<div class="back"><img src="img/brand/rooster.png" alt=""></div>') + '</div>' +
        (p.top ? '<span class="tag">' + escapeAttr(t().tieTop) + '</span>' : '') +
        (c ? '<span class="order">#' + escapeAttr(numFor(c)) + '</span>' : '') +
        '<div class="tname">' + (p.ch ? avHtml(p.ch, p.who, 'sm') : '') + escapeAttr(p.who || '') + '</div></div>';
    }
    grid.innerHTML = html;
    renderTieWin(tie);
  }

  var tieKey = '', tieTick = null;
  var tieSeen = {};
  function renderTieWin(tie) {
    var top = null;
    (tie.picks || []).forEach(function (p) { if (p.top && p.id != null) top = { pick: p, card: cardById(p.id) }; });
    if (tie.phase === 'done' && top && top.card) {
      var src = imgFor(top.card, false);
      if ($('tieWinImg').getAttribute('src') !== src) $('tieWinImg').setAttribute('src', src);
      $('tieWinTitle').textContent = top.pick.who ? t().tieWins(tie.winner || top.pick.who) : t().noName;
      $('tieWinSub').textContent = t().tieWinSub(namesFor(top.card).main, numFor(top.card));
      startConfetti('tieConfetti');
    } else {
      stopConfetti('tieConfetti');
    }
  }

  function escapeAttr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  // Confetti for the winner screen
  var confettiOn = {};
  function startConfetti(id) {
    if (confettiOn[id]) return;
    confettiOn[id] = true;
    var box = $(id), colors = ['#FEB500', '#14B8B8', '#EB4C1B', '#8B5CF6', '#F9EFE7', '#2E9E6B'], html = '';
    for (var i = 0; i < 70; i++) {
      html += '<i style="left:' + (Math.random() * 100) + '%;background:' + colors[i % colors.length] +
        ';animation-duration:' + (3 + Math.random() * 3) + 's;animation-delay:' + (-Math.random() * 5) + 's"></i>';
    }
    box.innerHTML = html;
  }
  function stopConfetti(id) { if (confettiOn[id]) { $(id).innerHTML = ''; confettiOn[id] = false; } }

  // ---------------------------------------------------------------- messages
  var send = function () {};

  function handle(msg) {
    if (!msg || typeof msg !== 'object') return;
    switch (msg.type) {
      case 'hello': onHello(msg); break;
      case 'state': onState(msg); break;
      case 'image': onImage(msg); break;
      case 'ping': S.connected = true; break;
    }
  }

  function onHello(m) {
    S.connected = true;
    if (m.lang) S.lang = m.lang === 'en' ? 'en' : 'es';
    if (m.names) S.names = m.names;
    if (m.layout) S.layout = layoutOf(m.layout);
    if (m.caller) S.caller = m.caller;
    if (m.deck) {
      var changed = !S.deck || S.deck.id !== m.deck.id;
      S.deck = m.deck;
      if (changed) { images = {}; parts = {}; asked = {}; tiles = {}; $('hCalled').innerHTML = ''; $('hRest').innerHTML = ''; }
    }
    render();
    send({ type: 'ready', protocol: PROTOCOL, have: Object.keys(images).map(Number) });
    requestMissing();
  }

  function onState(m) {
    if (m.sid !== S.sid) { S.sid = m.sid; S.seq = -1; }
    if (typeof m.seq === 'number' && m.seq <= S.seq) return; // old or duplicate
    if (typeof m.seq === 'number') S.seq = m.seq;
    S.connected = true;
    if (m.status) S.status = m.status;
    if ('current' in m) S.current = m.current;
    if (m.called) S.called = m.called;
    if (m.total) S.total = m.total;
    if (m.auto) S.auto = m.auto;
    if (m.winners) S.winners = m.winners;
    if ('look' in m) S.look = m.look || null;
    if ('join' in m) S.join = m.join || null;
    if ('live' in m) S.live = m.live || null;
    if ('tie' in m) {
      S.tie = m.tie || null;
      // New round (nothing flipped yet) or Tie Breaker closed: forget which cards already flipped.
      if (!S.tie || !(S.tie.picks || []).some(function (p) { return p.id != null; })) tieSeen = {};
    }
    if (m.layout) S.layout = layoutOf(m.layout);
    if (m.names) S.names = m.names;
    if (m.lang) S.lang = m.lang === 'en' ? 'en' : 'es';
    render();
    requestMissing();
  }

  /** Custom-deck pictures arrive in base64 chunks (Cast messages are limited to 64 KB). */
  function onImage(m) {
    if (!S.deck || m.deckId !== S.deck.id) return;
    var p = parts[m.id] || (parts[m.id] = { got: 0, parts: m.parts, chunks: [] });
    if (p.chunks[m.part] == null) { p.chunks[m.part] = m.data; p.got++; }
    if (p.got === p.parts) {
      var bin = atob(p.chunks.join(''));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      images[m.id] = URL.createObjectURL(new Blob([bytes], { type: m.mime || 'image/jpeg' }));
      delete parts[m.id];
      render();
    }
  }

  /** Ask the phone for pictures we can't load ourselves: current card first, then upcoming/called ones. */
  var asked = {};
  function requestMissing() {
    if (!S.deck) return;
    var need = [];
    var wanted = [S.current].concat(S.called.slice().reverse());
    if (S.tie && S.tie.picks) S.tie.picks.forEach(function (p) { if (p.id != null) wanted.unshift(p.id); });
    if (S.look && S.look.id != null) wanted.unshift(S.look.id);
    // The History view shows every card, so the rest of the deck comes after the called ones.
    if (S.layout === 'history') S.deck.cards.forEach(function (c) { wanted.push(c.id); });
    for (var i = 0; i < wanted.length; i++) {
      var c = cardById(wanted[i]);
      if (c && !c.img && !images[c.id] && !asked[c.id]) { need.push(c.id); asked[c.id] = true; }
    }
    if (need.length) send({ type: 'need', deckId: S.deck.id, ids: need.slice(0, 12) });
  }

  // ---------------------------------------------------------------- Cast
  var onCast = /CrKey|Android TV|GoogleTV|Fuchsia/i.test(navigator.userAgent) && window.cast && cast.framework;
  if (onCast) {
    var ctx = cast.framework.CastReceiverContext.getInstance();
    var lastSender = null;
    ctx.addCustomMessageListener(NS, function (e) {
      lastSender = e.senderId;
      var data = e.data;
      if (typeof data === 'string') { try { data = JSON.parse(data); } catch (err) { return; } }
      handle(data);
    });
    ctx.addEventListener(cast.framework.system.EventType.SENDER_CONNECTED, function () { S.connected = true; render(); });
    ctx.addEventListener(cast.framework.system.EventType.SENDER_DISCONNECTED, function () {
      // Keep showing the last card; the phone resumes the session and resends everything.
      if (ctx.getSenders().length === 0) { S.connected = false; render(); }
    });
    send = function (obj) {
      try {
        if (lastSender) ctx.sendCustomMessage(NS, lastSender, obj);
        else ctx.sendCustomMessage(NS, undefined, obj); // broadcast
      } catch (err) { /* sender may be gone */ }
    };
    var options = new cast.framework.CastReceiverOptions();
    options.disableIdleTimeout = true; // a game can sit paused for a long time
    options.customNamespaces = {};
    options.customNamespaces[NS] = cast.framework.system.MessageType.JSON;
    options.statusText = 'Lotería Duo';
    ctx.start(options);
  }

  // ---------------------------------------------------------------- demo (browser preview)
  var params = new URLSearchParams(location.search);
  if (params.has('demo')) startDemo(params);
  // Test hook for feeding messages from the browser console (never active on a TV).
  if (params.has('test') || params.has('demo')) window.ldReceiver = { handle: handle, state: S, fit: fit, onSend: function (fn) { send = fn; } };

  // ---------------------------------------------------------------- AirPlay (iPhone second screen)
  // The app shows this page full-screen on the AirPlay TV and calls window.ldReceiver.handle(msg);
  // replies go back through the "ld" WebKit message handler. Same protocol as Chromecast.
  var airplay = params.has('airplay') && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.ld;
  if (airplay) {
    send = function (obj) { try { window.webkit.messageHandlers.ld.postMessage(obj); } catch (e) {} };
    window.ldReceiver = { handle: handle, state: S, fit: fit };
    // Newer apps pass the TV's exact size (points); older ones don't, and the viewport is used.
    if (window.__ldSize) fit(window.__ldSize.w, window.__ldSize.h);
    send({ type: 'loaded', protocol: PROTOCOL, w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio });
  }

  /** Lays the page out for an exact screen size (px) and stops the web view from zooming it. */
  function fit(w, h) {
    w = Math.round(Number(w)); h = Math.round(Number(h));
    if (!(w > 0 && h > 0)) return;
    var meta = document.querySelector('meta[name=viewport]');
    if (meta) meta.setAttribute('content', 'width=' + w + ', height=' + h + ', initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no');
    var root = document.documentElement.style;
    root.setProperty('--W', w + 'px');
    root.setProperty('--H', h + 'px');
    render();
  }

  function startDemo(p) {
    var lang = p.get('lang') === 'en' ? 'en' : 'es';
    fetch('demo-classic.json').then(function (r) { return r.json(); }).then(function (cards) {
      var deck = { id: 'classic', name: 'Lotería Clásica', type: 'official', cards: cards.map(function (c) { return { id: c.id, es: c.es, en: c.en, img: 'classic' }; }) };
      handle({ type: 'hello', lang: lang, names: p.get('names') || 'both', layout: p.get('layout') || 'history', deck: deck, caller: { name: 'Abuela Rosa' } });
      var order = deck.cards.map(function (c) { return c.id; }).sort(function () { return Math.random() - 0.5; });
      var called = order.slice(0, Number(p.get('n') || 8));
      var seq = 0;
      var status = p.get('status') || 'playing';
      function push() {
        handle({ type: 'state', sid: 'demo', seq: seq++, status: status, current: called[called.length - 1], called: called.slice(), total: 54, auto: { on: true, secs: 5 }, winners: ['María', 'Tío Beto'] });
      }
      push();
      if (p.has('auto')) setInterval(function () {
        if (called.length < order.length) { called.push(order[called.length]); push(); }
      }, 4000);
      window.demo = {
        next: function () { if (called.length < order.length) { called.push(order[called.length]); push(); } },
        status: function (s) { status = s; push(); },
        layout: function (l) { handle({ type: 'state', sid: 'demo', seq: seq++, layout: l }); },
        offline: function () { S.connected = false; render(); },
        // demo.join(true | false): live game QR (players join from their phones)
        join: function (on) {
          handle({ type: 'state', sid: 'demo', seq: seq++, status: status, join: on ? { code: 'K7M-X4Q', url: 'https://juega.loteriaduo.com/?c=K7MX4Q', count: 12 } : null });
        },
        ready: function () { called = []; handle({ type: 'state', sid: 'demo2', seq: 0, status: 'ready', current: null, called: [], total: 54 }); },
        // demo.look('search' | 'card' | null, cardId, query)
        look: function (kind, id, q) {
          handle({ type: 'state', sid: 'demo', seq: seq++, status: status, look: kind ? { kind: kind, id: id, q: q || '' } : null });
        },
        called: function () { return called.slice(); },
        // demo.live('roster' | 'claim' | 'claim2' | 'vote' | 'false' | null, players = 8): live-game players and calls
        live: function (kind, n) {
          var who = [['Ana', 'tia'], ['Tío Beto', 'tio'], ['Lupe', 'quince'], ['Carlos', 'luchador'], ['Sofi', 'nina'], ['Abuela', 'abuela'], ['Pepe', 'nino'], ['Steve', 'gringo'], ['María', 'luna'], ['Diego', 'taquero'], ['Rosa', 'bailarina'], ['Memo', 'pelon']];
          var roster = who.slice(0, n || 8).map(function (w, i) { return { id: 'p' + i, name: w[0], ch: w[1] }; });
          var live = { roster: roster, claims: [], vote: null, result: null };
          if (kind === 'claim') live.claims = [{ id: 'p0', name: 'Ana', ch: 'tia', at: Date.now() }];
          if (kind === 'claim2') live.claims = [{ id: 'p0', name: 'Ana', ch: 'tia', at: Date.now() }, { id: 'p6', name: 'Pepe', ch: 'nino', at: Date.now() }];
          if (kind === 'vote') live.vote = { ids: ['p0', 'p6'], names: ['Ana', 'Pepe'], chs: ['tia', 'nino'], votes: { p0: 'split' }, pot: { total: '$20', each: '$10' } };
          if (kind === 'false') live.result = { kind: 'false', ids: ['p0'], names: ['Ana'], at: Date.now() };
          handle({ type: 'state', sid: 'demo', seq: seq++, status: status, live: kind === null ? null : live, join: { code: 'K7M-X4Q', url: 'https://juega.loteriaduo.com/?c=K7MX4Q', count: roster.length } });
        },
        // demo.tie('pick' | 'reveal' | 'done' | null, players = 4)
        tie: function (phase, n) {
          if (!phase) { handle({ type: 'state', sid: 'demo', seq: seq++, status: status, tie: null }); return; }
          n = n || 4;
          var who = ['María', 'Tío Beto', 'Abuela', 'Carlos', 'Lupe', 'Juan', 'Sofi', 'Pepe'];
          var ids = order.slice(20, 20 + n), up = phase === 'pick' ? 2 : n, best = -1;
          for (var i = 0; i < up; i++) if (best < 0 || ids[i] > ids[best]) best = i;
          var picks = ids.map(function (id, i) { return { id: i < up ? id : null, who: i < up ? (who[i] || 'Jugador ' + (i + 1)) : '', top: i === best }; });
          handle({ type: 'state', sid: 'demo', seq: seq++, status: 'tie', tie: { phase: phase, picks: picks, winner: phase === 'done' ? picks[best].who : '', next: phase === 'pick' ? (who[up] || '') : '' } });
        },
      };
    });
  }

  window.addEventListener('resize', function () { render(); });
  render();
})();
