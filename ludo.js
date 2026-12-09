/* Ludo for Michezo. Five types, 2 to 4 players, optional computer opponents. Loaded after index.html's own script.
   Token positions: -1 in base, 0..51 on the loop (counted from that colour's start square), 52..56 in the home lane, 57 home. */
const LT = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],
  [8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LNAME = { 0: 'Red', 1: 'Green', 2: 'Yellow', 3: 'Blue' }, LSAFE = [0, 8, 13, 21, 26, 34, 39, 47];
const LHOME = [k => [7, 1 + k], k => [1 + k, 7], k => [7, 13 - k], k => [13 - k, 7]], LBASE = [[0, 0], [0, 9], [9, 9], [9, 0]], LSLOT = [[1, 1], [1, 4], [4, 1], [4, 4]];
const LMODES = {
  classic: { name: 'Classic', d: 'Four tokens each. Roll a six to leave base.', tok: 4, six: true },
  quick: { name: 'Quick', d: 'Two tokens each, and one starts on the board. A fast game.', tok: 2, six: true, out: true },
  master: { name: 'Master', d: 'Capture a rival first, or your tokens cannot go home.', tok: 4, six: true, cut: true },
  team: { name: 'Team Up', d: 'Two against two. Red and Yellow face Green and Blue.', tok: 4, six: true, team: true },
  easy: { name: 'Easy', d: 'Any roll leaves base. Good for young players.', tok: 4, six: false }
};
// Static look of each of the 225 board cells.
const LCELL = (function () {
  const c = Array(225).fill('');
  LBASE.forEach((b, k) => { for (let r = 0; r < 6; r++) for (let x = 0; x < 6; x++) c[(b[0] + r) * 15 + b[1] + x] = 'b' + k; LSLOT.forEach(s => { c[(b[0] + s[0]) * 15 + b[1] + s[1]] = 'b' + k + ' slot'; }); });
  for (let r = 6; r < 9; r++) for (let x = 6; x < 9; x++) c[r * 15 + x] = 'ctr';
  LT.forEach((p, i) => { c[p[0] * 15 + p[1]] = 'tk' + (i % 13 === 0 ? ' s' + (i / 13) : '') + (LSAFE.indexOf(i) >= 0 && i % 13 ? ' star' : ''); });
  LHOME.forEach((f, k) => { for (let j = 0; j < 5; j++) { const p = f(j); c[p[0] * 15 + p[1]] = 'h' + k; } });
  return c;
})();
function ludoCell(c, p, i) { if (p < 0) return [LBASE[c][0] + LSLOT[i][0], LBASE[c][1] + LSLOT[i][1]]; if (p <= 51) return LT[(c * 13 + p) % 52]; if (p <= 56) return LHOME[c](p - 52); return [7, 7]; }
function ludoNext(p, d, canHome) { // -2 means the move is not allowed
  if (p >= 52) return p + d <= 57 ? p + d : -2;
  if (p <= 50 && d > 50 - p) { if (!canHome) return (p + d) % 52; const np = 52 + (d - (50 - p) - 1); return np <= 57 ? np : -2; }
  return (p + d) % 52;
}
const ludoTeam = c => c % 2, ludoDone = (g, c) => g.t[c].every(p => p === 57);
function ludoNew(mode, n, cpu) {
  const M = LMODES[mode] || LMODES.classic; if (M.team) n = 4;
  const colors = n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3], t = {}, cut = {};
  colors.forEach(c => { t[c] = Array(M.tok).fill(-1); if (M.out) t[c][0] = 0; cut[c] = false; });
  return { phase: 'play', mode, n, cpu: !!cpu, colors, t, cut, turn: colors[0], die: 0, rolled: false, sixes: 0, win: -1, msg: '', seats: {} };
}
function ludoMoves(g, c) {
  const M = LMODES[g.mode], out = [];
  g.t[c].forEach((p, i) => { if (p === 57) return; let np; if (p < 0) { if (M.six && g.die !== 6) return; np = 0; } else np = ludoNext(p, g.die, !M.cut || g.cut[c]); if (np !== -2) out.push({ i, np }); });
  return out;
}
function ludoPass(g) { g.sixes = 0; g.rolled = false; for (let k = 0; k < 4; k++) { g.turn = g.colors[(g.colors.indexOf(g.turn) + 1) % g.colors.length]; if (!ludoDone(g, g.turn)) return; } }
function ludoMove(s, mv) {
  const g = s.g, c = g.turn, M = LMODES[g.mode]; let hit = false;
  g.t[c][mv.i] = mv.np; g.msg = '';
  if (mv.np <= 51) { const abs = (c * 13 + mv.np) % 52;
    if (LSAFE.indexOf(abs) < 0) g.colors.forEach(o => { if (o === c || (M.team && ludoTeam(o) === ludoTeam(c))) return; g.t[o].forEach((p, j) => { if (p >= 0 && p <= 51 && (o * 13 + p) % 52 === abs) { g.t[o][j] = -1; hit = true; } }); });
    if (hit) { g.cut[c] = true; g.msg = LNAME[c] + ' captures a token.'; } }
  const who = k => (g.seats || {})[k] || LNAME[k];
  if (ludoDone(g, c)) {
    if (M.team) { const mate = (c + 2) % 4; if (ludoDone(g, mate)) { g.win = c; g.phase = 'over'; [c, mate].forEach(k => { const n = (g.seats || {})[k]; if (n && s.players.indexOf(n) >= 0) addPt(s, n, 2); }); return; } }
    else { g.win = c; g.phase = 'over';
      if (g.colors.length === 2) finish(s, c, g.colors.find(k => k !== c), LNAME); else { const n = (g.seats || {})[c]; if (n && s.players.indexOf(n) >= 0) addPt(s, n, 2); }
      g.msg = who(c) + ' brings every token home.'; return; }
  }
  if ((g.die === 6 || hit || mv.np === 57) && !ludoDone(g, c)) g.rolled = false; else ludoPass(g);
}
function ludoRoll(s) {
  const g = s.g, c = g.turn; if (g.phase !== 'play' || g.rolled) return;
  g.die = 1 + Math.floor(Math.random() * 6); g.msg = '';
  if (g.die === 6) { g.sixes++; if (g.sixes === 3) { g.msg = LNAME[c] + ' rolled three sixes and loses the turn.'; ludoPass(g); return; } } else g.sixes = 0;
  const mv = ludoMoves(g, c);
  if (!mv.length) { g.msg = LNAME[c] + ' rolled ' + g.die + ' and cannot move.'; if (g.die !== 6) ludoPass(g); return; }
  g.rolled = true;
  if (mv.every(m => m.np === mv[0].np && g.t[c][m.i] === g.t[c][mv[0].i])) ludoMove(s, mv[0]);
}
const ludoCpu = (g, c) => g.cpu && c !== g.colors[0];
function ludoCpuStep(s) { // a simple opponent: capture if it can, then get home, then leave base, then push the leader
  const g = s.g, c = g.turn; if (!g.rolled) return ludoRoll(s);
  const M = LMODES[g.mode]; let best = null, bs = -1;
  ludoMoves(g, c).forEach(m => { let sc = Math.random(); const from = g.t[c][m.i];
    if (m.np <= 51) { const abs = (c * 13 + m.np) % 52; if (LSAFE.indexOf(abs) < 0 && g.colors.some(o => o !== c && !(M.team && ludoTeam(o) === ludoTeam(c)) && g.t[o].some(p => p >= 0 && p <= 51 && (o * 13 + p) % 52 === abs))) sc += 50; if (LSAFE.indexOf(abs) >= 0) sc += 4; }
    if (m.np === 57) sc += 30; if (from < 0) sc += 20; if (m.np >= 52) sc += 8; sc += Math.max(from, 0) / 10; if (sc > bs) { bs = sc; best = m; } });
  if (best) ludoMove(s, best);
}
let ludoTimer = null;
function ludoKick() { // lets computer players take their turns; in a room only the room owner's phone runs them
  clearTimeout(ludoTimer);
  ludoTimer = setTimeout(() => { const g = state.g; if (state.game !== 'ludo' || !g || g.phase !== 'play' || !ludoCpu(g, g.turn)) return;
    if (room && !(state.meta && state.meta.owner === myName)) return; act(s => ludoCpuStep(s)); if (state.g.phase === 'over') confetti(120); ludoKick(); }, 850);
}
let ludoPick = { mode: 'classic', n: 4, cpu: false };
GAMES.ludo = { name: 'Ludo', blurb: 'Race your tokens home. Five types to choose from.', cat: 'board', pl: '2 to 4 players', min: 0, init: () => ({ phase: 'setup', seats: {} }),
  view(g, s) {
    if (g.phase === 'setup') {
      const P = ludoPick, M = LMODES[P.mode];
      return [h('p', { class: 'who' }, 'Pick your Ludo'),
        h('div', { id: 'ludoModes' }, Object.keys(LMODES).map(k => h('button', { class: 'lm' + (P.mode === k ? ' on' : ''), onclick: () => { P.mode = k; if (LMODES[k].team) P.n = 4; render(); } }, h('b', null, LMODES[k].name), h('span', null, LMODES[k].d)))),
        h('p', { class: 'hint' }, 'Players'), h('div', { class: 'row seg' }, [2, 3, 4].map(n => btn(String(n), P.n === n ? 'on' : '', () => { P.n = n; render(); }, M.team && n !== 4))),
        h('div', { class: 'row seg' }, btn('Everyone is a person', !P.cpu ? 'on' : '', () => { P.cpu = false; render(); }), btn('Computer opponents', P.cpu ? 'on' : '', () => { P.cpu = true; render(); })),
        btn('Start ' + M.name + ' Ludo', 'go big', () => { act(s => { const seats = s.g.seats || {}; s.g = ludoNew(P.mode, P.n, P.cpu); s.g.seats = seats; }); ludoKick(); })];
    }
    const M = LMODES[g.mode], c = g.turn, mine = g.phase === 'play' && !ludoCpu(g, c), moves = mine && g.rolled ? ludoMoves(g, c) : [];
    const who = k => ((g.seats || {})[k] || LNAME[k]) + (ludoCpu(g, k) ? ' (computer)' : '');
    const cells = {}; g.colors.forEach(k => g.t[k].forEach((p, i) => { const rc = ludoCell(k, p, i), key = rc[0] * 15 + rc[1]; (cells[key] = cells[key] || []).push({ k, i }); }));
    const tapTok = (k, i) => () => { if (k !== c) return; if (!seatOk(g, c)) return toast('It is ' + g.seats[c] + "'s turn."); const mv = moves.find(m => m.i === i); if (!mv) return;
      act(s => ludoMove(s, mv)); if (state.g.phase === 'over') confetti(120); ludoKick(); };
    const bd = h('div', { id: 'ludo' });
    for (let q = 0; q < 225; q++) { const ts = cells[q] || [], cell = h('div', { class: 'lc ' + LCELL[q] + (ts.length > 1 ? ' many' : '') });
      ts.forEach(t => { const mv = t.k === c && moves.some(m => m.i === t.i); cell.append(h('button', { class: 'tok c' + t.k + (mv ? ' mv' : ''), 'aria-label': LNAME[t.k] + ' token' + (mv ? ', can move' : ''), disabled: !mv, onclick: tapTok(t.k, t.i) })); });
      bd.append(cell); }
    const roll = () => { if (!seatOk(g, c)) return toast('It is ' + g.seats[c] + "'s turn."); act(s => ludoRoll(s)); if (state.g.phase === 'over') confetti(120); ludoKick(); };
    const status = g.phase === 'over' ? (M.team ? who(g.win) + ' and ' + who((g.win + 2) % 4) + ' win' : who(g.win) + ' wins') : g.rolled ? who(c) + ': tap a glowing token' : who(c) + ' to roll';
    return [h('p', { class: 'who', style: 'color:var(--lc' + c + ')' }, status), h('p', { class: 'hint' }, g.msg || M.name + ' Ludo. Stars and start squares are safe.'), bd,
      h('div', { class: 'row' }, h('div', { class: 'ldie', 'aria-label': g.die ? 'Rolled ' + g.die : 'Not rolled yet' }, g.die ? '⚀⚁⚂⚃⚄⚅'[g.die - 1] : '·'), btn('Roll', 'go big', roll, g.phase !== 'play' || g.rolled || !mine)),
      ...dareBox(g, s), seatRow(g, g.colors.map(k => [k, LNAME[k]])), btn('New game or change type', 'gold', () => { clearTimeout(ludoTimer); act(s => { s.g = { phase: 'setup', seats: s.g.seats || {} }; }); })];
  } };
LOOK.ludo = ['#ff7a3d', 'L'];
