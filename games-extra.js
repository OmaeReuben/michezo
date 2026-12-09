/* Extra Michezo games for bigger groups. Loaded after index.html's own script, so it can use its helpers. */
// ----- Bingo: every phone in the room gets its own card; called numbers mark themselves -----
function bingoCard(id) {
  const k = 'mz-bingo-' + id;
  try { const c = JSON.parse(localStorage.getItem(k)); if (Array.isArray(c) && c.length === 25) return c; } catch (e) {}
  const card = [];
  for (let col = 0; col < 5; col++) { const pool = []; for (let n = 1; n <= 15; n++) pool.push(col * 15 + n); const pick = shuf(pool).slice(0, 5); for (let r = 0; r < 5; r++) card[r * 5 + col] = pick[r]; }
  card[12] = 0; try { localStorage.setItem(k, JSON.stringify(card)); } catch (e) {}
  return card;
}
const BLINES = [[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14],[15,16,17,18,19],[20,21,22,23,24],[0,5,10,15,20],[1,6,11,16,21],[2,7,12,17,22],[3,8,13,18,23],[4,9,14,19,24],[0,6,12,18,24],[4,8,12,16,20]];
const RPSI = { r: '✊', p: '✋', s: '✌️' }, RPSN = { r: 'Rock', p: 'Paper', s: 'Scissors' };
function rpsNew(s) { const n = s.players.length, a = Math.floor(Math.random() * n); let b = a; while (n > 1 && b === a) b = Math.floor(Math.random() * n); return { a: s.players[a], b: s.players[b], picks: {}, win: '' }; }
Object.assign(GAMES, {
bingo: { name: 'Bingo', blurb: 'One caller, a card on every phone. First full line wins.', min: 0, pl: 'Any number', init: () => ({ id: Math.random().toString(36).slice(2, 8), called: [], winner: null }),
  view(g, s) {
    const card = bingoCard(g.id), hit = n => n === 0 || g.called.indexOf(n) >= 0, has = BLINES.some(l => l.every(i => hit(card[i]))), last = g.called[g.called.length - 1];
    const grid = h('div', { id: 'bingo' }, 'BINGO'.split('').map(c => h('b', null, c)), card.map(n => h('div', { class: 'bc' + (hit(n) ? ' on' : '') }, n || '★')));
    return [h('p', { class: 'who' }, g.winner ? g.winner + ' has BINGO!' : last ? 'Called: ' + 'BINGO'[Math.floor((last - 1) / 15)] + ' ' + last : 'Tap Call to draw the first number'),
      h('p', { class: 'hint' }, g.called.length + ' of 75 called. Every phone in the room has its own card, and called numbers mark themselves.'), grid,
      h('div', { class: 'row' }, btn('Call next number', 'gold big', () => act(s => { const left = []; for (let n = 1; n <= 75; n++) if (s.g.called.indexOf(n) < 0) left.push(n); if (left.length) s.g.called.push(left[Math.floor(Math.random() * left.length)]); }), !!g.winner || g.called.length >= 75),
        btn('BINGO!', 'go big', () => { act(s => { if (s.g.winner) return; s.g.winner = room ? myName : (s.players[0] || 'This card'); if (room) addPt(s, myName, 3); }); confetti(140); }, !has || !!g.winner)),
      btn('New game, new cards', '', () => act(s => { s.g = GAMES.bingo.init(); }))];
  } },
react: { name: 'Reaction Race', blurb: 'Wait for green, then tap first.', min: 0, pl: 'Any number', init: () => ({ phase: 'idle', goAt: 0, winner: null, ms: 0 }),
  view(g, s) {
    const names = room ? [myName || 'Me'] : (s.players.length ? s.players.slice(0, 8) : ['Tap here']), go = g.phase === 'run' && Date.now() >= g.goAt;
    const start = () => act(s => { s.g = { phase: 'run', goAt: Date.now() + 2000 + Math.floor(Math.random() * 3500), winner: null, ms: 0 }; });
    const tap = name => () => { if (g.phase !== 'run') return; if (Date.now() < g.goAt) return toast(name + ' jumped the gun. Wait for green.');
      act(s => { if (s.g.winner) return; s.g.winner = name; s.g.ms = Date.now() - s.g.goAt; s.g.phase = 'done'; addPt(s, name, 1); }); confetti(60); };
    if (g.phase !== 'run') return [h('p', { class: 'who' }, g.winner ? g.winner + ' wins in ' + g.ms + ' ms' : 'Fastest finger wins'),
      h('p', { class: 'hint' }, room ? 'Every phone gets a pad. When it turns green, tap.' : 'One pad per player on this phone. When they turn green, tap yours.'), btn(g.winner ? 'Race again' : 'Start', 'go big', start)];
    return [h('p', { class: 'who' }, go ? 'TAP!' : 'Wait for green…'), go ? null : h('span', { 'data-ends': g.goAt, style: 'display:none' }, '9'),
      h('div', { id: 'pads' }, names.map(n => h('button', { class: 'pad' + (go ? ' go' : ''), onclick: tap(n) }, n)))];
  } },
rps: { name: 'Rock Paper Scissors', blurb: 'Two players, secret picks. Loser takes a dare.', min: 2, init: s => rpsNew(s),
  view(g, s) {
    const both = g.picks.a && g.picks.b;
    const pick = (side, c) => () => { act(s => { const G = s.g; G.picks[side] = c; if (G.picks.a && G.picks.b) { const x = G.picks.a, y = G.picks.b;
      if (x === y) G.win = 'tie'; else { const aw = (x === 'r' && y === 's') || (x === 's' && y === 'p') || (x === 'p' && y === 'r'); G.win = aw ? G.a : G.b; addPt(s, G.win, 1); G.loser = aw ? G.b : G.a; setDare(s); } } });
      if (state.g.win && state.g.win !== 'tie') confetti(70); };
    const three = side => h('div', { class: 'row' }, ['r', 'p', 's'].map(c => btn(RPSI[c] + ' ' + RPSN[c], 'big', pick(side, c))));
    if (both) return [h('p', { class: 'who' }, g.a + ' ' + RPSI[g.picks.a] + '  vs  ' + RPSI[g.picks.b] + ' ' + g.b), h('p', { class: 'who' }, g.win === 'tie' ? 'A tie. Go again' : g.win + ' wins'), ...dareBox(g, s), btn('Next round', 'go big', () => act(s => { s.g = rpsNew(s); }))];
    if (room) { const side = myName === g.a ? 'a' : myName === g.b ? 'b' : null;
      return [h('p', { class: 'who' }, g.a + '  vs  ' + g.b), side && !g.picks[side] ? three(side) : h('p', { class: 'hint' }, side ? 'Locked in. Waiting for the other player.' : 'Waiting for both players to pick.'), btn('Different players', '', () => act(s => { s.g = rpsNew(s); }))]; }
    const side = g.picks.a ? 'b' : 'a', cur = side === 'a' ? g.a : g.b;
    return [h('p', { class: 'who' }, g.a + '  vs  ' + g.b), h('div', { class: 'cardp secret' }, 'Pass the phone to ' + cur + '. Nobody else looks.'), three(side), btn('Different players', '', () => act(s => { s.g = rpsNew(s); }))];
  } }
});
Object.assign(LOOK, { bingo: ['#ffd23f', 'B'], react: ['#7ee081', '⚡'], rps: ['#2ee6ff', 'RPS'] });
