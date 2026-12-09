/* Michezo platform layer. Loaded by index.html (full) and kadi.html (sign-in, notices and sound only).
   Accounts, avatars, languages, sound, the arcade dashboard and menu, donations, partners, clans, public rooms.
   All data lives under tables/_... in Firestore so the existing rules cover it.
   SECURITY NOTE: accounts are checked in the browser against a salted hash stored in Firestore. With open rules this
   keeps honest players honest; it is not strong security. Move to Firebase Auth and locked rules before real money or
   sensitive data depends on it. */
(function () {
'use strict';
if (!window.firebase || typeof FIREBASE_CONFIG === 'undefined' || !FIREBASE_CONFIG.apiKey) return;
const HUB = !!document.getElementById('home');
const $ = id => document.getElementById(id);
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
let fdb; try { if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG); fdb = firebase.firestore(); } catch (e) { return; }
const FV = firebase.firestore.FieldValue;
const accRef = u => fdb.doc('tables/_accounts/list/' + u), setRef = fdb.doc('tables/_settings');
const say = m => { if (typeof toast === 'function') toast(m); };
const PHONE = '0769320691', EMAIL = 'reubenomae@gmail.com', DEV = 'Omae Tech Solutions';
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}

// ---------- Languages ----------
const LANGS = { en: 'English', sw: 'Kiswahili', fr: 'Français', es: 'Español' }, LK = ['en', 'sw', 'fr', 'es'];
let lang = ls.get('mz-lang') || String(navigator.language || 'en').slice(0, 2); if (!LANGS[lang]) lang = 'en';
const T = {
games:['Games','Michezo','Jeux','Juegos'],clans:['Clans','Koo','Clans','Clanes'],donate:['Donate','Changia','Don','Donar'],events:['Events','Matukio','Événements','Eventos'],me:['Me','Mimi','Moi','Yo'],
all:['All','Zote','Tous','Todos'],party:['Party','Sherehe','Fête','Fiesta'],board:['Board','Bao','Plateau','Tablero'],puzzle:['Puzzle','Fumbo','Casse-tête','Puzle'],crowd:['Big groups','Vikundi vikubwa','Grands groupes','Grupos grandes'],
hello:['Welcome back','Karibu tena','Bon retour','Hola de nuevo'],
pick:['Pick a game. Tap Room to play with friends anywhere.','Chagua mchezo. Gusa Room kucheza na marafiki popote.','Choisis un jeu. Touche Room pour jouer avec tes amis, où qu’ils soient.','Elige un juego. Toca Room para jugar con amigos donde sea.'],
signin:['Sign in','Ingia','Connexion','Entrar'],create:['Create account','Fungua akaunti','Créer un compte','Crear cuenta'],user:['Username','Jina la mtumiaji','Nom d’utilisateur','Usuario'],pin:['Password or PIN','Nenosiri au PIN','Mot de passe ou PIN','Contraseña o PIN'],
haveAcc:['I already have an account','Nina akaunti tayari','J’ai déjà un compte','Ya tengo cuenta'],newHere:['New here? Create an account','Mgeni? Fungua akaunti','Nouveau ? Crée un compte','¿Nuevo? Crea una cuenta'],
userRule:['Username: 3 to 14 letters, numbers or _','Jina: herufi 3 hadi 14, namba au _','Nom : 3 à 14 lettres, chiffres ou _','Usuario: de 3 a 14 letras, números o _'],pinRule:['Password: at least 4 characters','Nenosiri: angalau herufi 4','Mot de passe : au moins 4 caractères','Contraseña: al menos 4 caracteres'],
taken:['That username is taken.','Jina hilo limechukuliwa.','Ce nom est déjà pris.','Ese usuario ya existe.'],wrong:['Wrong username or password.','Jina au nenosiri si sahihi.','Nom ou mot de passe incorrect.','Usuario o contraseña incorrectos.'],
neterr:['Could not reach the server. Check your connection.','Imeshindwa kufikia seva. Angalia mtandao.','Serveur injoignable. Vérifie ta connexion.','No se pudo conectar. Revisa tu conexión.'],
welcome:['Welcome to Michezo','Karibu Michezo','Bienvenue sur Michezo','Bienvenido a Michezo'],free:['Free games for everyone. No ads.','Michezo ya bure kwa wote. Hakuna matangazo.','Des jeux gratuits pour tous. Sans pub.','Juegos gratis para todos. Sin anuncios.'],
wait:['The host needs to let you in. Keep this page open and it will unlock on its own.','Mwenyeji anahitaji kukuruhusu. Acha ukurasa huu wazi, utafunguka wenyewe.','L’hôte doit t’autoriser. Garde cette page ouverte, elle se débloquera toute seule.','El anfitrión debe darte acceso. Deja esta página abierta y se abrirá sola.'],
waitT:['Almost in','Karibu uingie','Presque','Casi dentro'],blocked:['This account is not allowed to play.','Akaunti hii hairuhusiwi kucheza.','Ce compte n’est pas autorisé à jouer.','Esta cuenta no puede jugar.'],
giftFor:['A gift for you','Zawadi yako','Un cadeau pour toi','Un regalo para ti'],thanks:['Say thank you','Sema asante','Dire merci','Dar las gracias'],from:['From','Kutoka kwa','De','De'],
donT:['Keep Michezo free','Saidia Michezo ibaki bure','Aide Michezo à rester gratuit','Mantén Michezo gratis'],
donText:['Every game here is free, and you will never see an advert. If Michezo gave you a laugh tonight, a small gift keeps the servers on and new games coming. Any amount is welcome. Asante sana.','Kila mchezo hapa ni bure, na hutaona tangazo lolote. Kama Michezo imekufurahisha leo, mchango mdogo husaidia seva kuendelea na michezo mipya kuja. Kiasi chochote kinakaribishwa. Asante sana.','Tous les jeux ici sont gratuits et tu ne verras jamais de publicité. Si Michezo t’a fait rire ce soir, un petit don garde les serveurs allumés et fait arriver de nouveaux jeux. Tout montant est le bienvenu. Asante sana.','Todos los juegos aquí son gratis y nunca verás un anuncio. Si Michezo te hizo reír esta noche, una pequeña donación mantiene los servidores encendidos y trae juegos nuevos. Cualquier cantidad es bienvenida. Asante sana.'],
amount:['Amount in KES','Kiasi kwa KES','Montant en KES','Cantidad en KES'],how:['How to send','Jinsi ya kutuma','Comment envoyer','Cómo enviar'],
step1:['1. Open M-Pesa and choose Send Money.','1. Fungua M-Pesa, chagua Tuma Pesa.','1. Ouvre M-Pesa et choisis Envoyer de l’argent.','1. Abre M-Pesa y elige Enviar dinero.'],step2:['2. Send to this number:','2. Tuma kwa namba hii:','2. Envoie à ce numéro :','2. Envía a este número:'],
step3:['3. Come back and tap the button below so we can thank you.','3. Rudi hapa ugonge kitufe hapa chini ili tukushukuru.','3. Reviens et touche le bouton ci-dessous pour qu’on te remercie.','3. Vuelve y toca el botón de abajo para darte las gracias.'],
copy:['Copy number','Nakili namba','Copier le numéro','Copiar número'],copied:['Number copied.','Namba imenakiliwa.','Numéro copié.','Número copiado.'],sent:['I have sent it','Nimetuma','Je l’ai envoyé','Ya lo envié'],
pledged:['Thank you. We will confirm once the money arrives.','Asante. Tutathibitisha pesa zikifika.','Merci. Nous confirmerons à la réception.','Gracias. Confirmaremos cuando llegue.'],yours:['Your donations','Michango yako','Tes dons','Tus donaciones'],
promised:['Promised','Imeahidiwa','Promis','Prometido'],received:['Received','Imepokelewa','Reçu','Recibido'],none:['Nothing here yet.','Bado hakuna kitu.','Rien pour l’instant.','Nada por ahora.'],enterAmt:['Enter an amount first.','Weka kiasi kwanza.','Indique d’abord un montant.','Escribe primero una cantidad.'],
evNote:['This room is run by an event partner. 5% of what you give goes to them.','Chumba hiki kinaendeshwa na mshirika wa tukio. 5% ya mchango wako huenda kwake.','Cette salle est gérée par un partenaire. 5 % de ton don lui revient.','Esta sala la gestiona un socio. El 5 % de tu donación es para él.'],
evT:['Run your event on Michezo','Endesha tukio lako kwa Michezo','Organise ton événement sur Michezo','Organiza tu evento en Michezo'],
evText:['Partners are event hosts: tour nights, parties, team days. Open a room for your crowd and earn 5% of every donation made in your rooms.','Washirika ni waandaaji wa matukio: safari, sherehe, siku za timu. Fungua chumba kwa watu wako na upate 5% ya kila mchango unaotolewa katika vyumba vyako.','Les partenaires organisent des événements : soirées, fêtes, journées d’équipe. Ouvre une salle pour ton public et gagne 5 % de chaque don fait dans tes salles.','Los socios organizan eventos: noches de tour, fiestas, días de equipo. Abre una sala para tu público y gana el 5 % de cada donación hecha en tus salas.'],
org:['Event or organisation name','Jina la tukio au shirika','Nom de l’événement ou de l’organisation','Nombre del evento u organización'],about:['What kind of events do you run?','Unaendesha matukio ya aina gani?','Quel type d’événements organises-tu ?','¿Qué tipo de eventos organizas?'],phone:['Phone number','Namba ya simu','Numéro de téléphone','Número de teléfono'],
apply:['Apply to be a partner','Omba kuwa mshirika','Demander à devenir partenaire','Solicitar ser socio'],applied:['Application sent. The Michezo team will review it.','Ombi limetumwa. Timu ya Michezo italipitia.','Demande envoyée. L’équipe Michezo va l’examiner.','Solicitud enviada. El equipo de Michezo la revisará.'],
rejected:['Your application was not approved. You can apply again.','Ombi lako halikuidhinishwa. Unaweza kuomba tena.','Ta demande n’a pas été approuvée. Tu peux réessayer.','Tu solicitud no fue aprobada. Puedes volver a intentarlo.'],partner:['Partner','Mshirika','Partenaire','Socio'],
newEvent:['Open an event room','Fungua chumba cha tukio','Ouvrir une salle d’événement','Abrir una sala de evento'],evDon:['Donations in your rooms','Michango katika vyumba vyako','Dons dans tes salles','Donaciones en tus salas'],share:['Your 5% share','Sehemu yako ya 5%','Ta part de 5 %','Tu parte del 5 %'],
fill:['Fill in every field.','Jaza kila sehemu.','Remplis tous les champs.','Completa todos los campos.'],evHow:['Every room you open is an event room. Share its invite link with your guests.','Kila chumba unachofungua ni chumba cha tukio. Shiriki kiungo cha mwaliko na wageni wako.','Chaque salle que tu ouvres est une salle d’événement. Partage son lien d’invitation avec tes invités.','Cada sala que abras es una sala de evento. Comparte el enlace de invitación con tus invitados.'],
myClan:['Your clan','Koo yako','Ton clan','Tu clan'],mkClan:['Start a clan','Anzisha koo','Créer un clan','Crear un clan'],cname:['Clan name','Jina la koo','Nom du clan','Nombre del clan'],ctag:['Tag: 2 to 5 letters','Kifupi: herufi 2 hadi 5','Sigle : 2 à 5 lettres','Sigla: de 2 a 5 letras'],motto:['Motto','Kauli mbiu','Devise','Lema'],
createClan:['Create clan','Unda koo','Créer le clan','Crear clan'],join:['Join','Jiunge','Rejoindre','Unirse'],leave:['Leave clan','Ondoka kwenye koo','Quitter le clan','Salir del clan'],topClans:['Top clans','Koo bora','Meilleurs clans','Mejores clanes'],topPlayers:['Top players','Wachezaji bora','Meilleurs joueurs','Mejores jugadores'],
members:['members','wanachama','membres','miembros'],tagTaken:['That tag is taken.','Kifupi hicho kimechukuliwa.','Ce sigle est pris.','Esa sigla ya existe.'],
clanInfo:['Points you win in rooms count for you and for your clan.','Pointi unazoshinda kwenye vyumba huhesabiwa kwako na kwa koo yako.','Les points gagnés en salle comptent pour toi et pour ton clan.','Los puntos que ganas en salas cuentan para ti y para tu clan.'],
avatar:['Your avatar','Sura yako','Ton avatar','Tu avatar'],random:['Surprise me','Nishangaze','Surprends-moi','Sorpréndeme'],save:['Save','Hifadhi','Enregistrer','Guardar'],saved:['Saved.','Imehifadhiwa.','Enregistré.','Guardado.'],
language:['Language','Lugha','Langue','Idioma'],sound:['Sound','Sauti','Son','Sonido'],sndAll:['Sounds and music on','Sauti na muziki vimewashwa','Sons et musique activés','Sonidos y música activados'],sndFx:['Sounds only','Sauti tu','Sons seulement','Solo sonidos'],sndOff:['Muted','Kimya','Muet','Silencio'],
contact:['Contact us','Wasiliana nasi','Nous contacter','Contacto'],dev:['Developed by','Imetengenezwa na','Développé par','Desarrollado por'],logout:['Log out','Toka','Se déconnecter','Cerrar sesión'],points:['points','pointi','points','puntos'],
skin:['Skin','Ngozi','Peau','Piel'],hair:['Hair','Nywele','Cheveux','Pelo'],hairc:['Hair colour','Rangi ya nywele','Couleur','Color de pelo'],eyes:['Eyes','Macho','Yeux','Ojos'],mouth:['Mouth','Mdomo','Bouche','Boca'],acc:['Extras','Mapambo','Accessoires','Accesorios'],shirt:['Top','Shati','Haut','Camisa'],bgc:['Background','Mandhari','Fond','Fondo'],
pubRoom:['Public room: anyone can find and join','Chumba cha wazi: yeyote anaweza kujiunga','Salle publique : tout le monde peut rejoindre','Sala pública: cualquiera puede unirse'],rtitle:['Room name (optional)','Jina la chumba (si lazima)','Nom de la salle (facultatif)','Nombre de la sala (opcional)'],
findPub:['Find public rooms','Tafuta vyumba vya wazi','Trouver des salles publiques','Buscar salas públicas'],noPub:['No public rooms are open right now. Create one.','Hakuna vyumba vya wazi sasa. Fungua kimoja.','Aucune salle publique ouverte. Crée-en une.','No hay salas públicas abiertas. Crea una.'],
report:['Report this room','Ripoti chumba hiki','Signaler cette salle','Denunciar esta sala'],reported:['Reported. Thank you.','Imeripotiwa. Asante.','Signalé. Merci.','Denunciado. Gracias.'],players:['players','wachezaji','joueurs','jugadores']
};
const t = k => { const r = T[k]; return r ? (r[LK.indexOf(lang)] || r[0]) : k; };
const NAMES = { ludo:['Ludo','Ludo','Parchís'],kadi:['Kadi','Kadi','Kadi'],bottle:['Zungusha Chupa','La Bouteille','La Botella'],wheel:['Gurudumu la Bahati','Roue de la Chance','Ruleta de la Suerte'],tod:['Ukweli au Changamoto','Action ou Vérité','Verdad o Reto'],duel:['Pambano','Duel','Duelo'],hotseat:['Kiti Moto','Sur le Gril','Silla Caliente'],
never:['Sijawahi','Je n’ai jamais','Yo Nunca'],rather:['Ungependa Lipi','Tu Préfères','Qué Prefieres'],likely:['Nani Zaidi','Qui est le Plus','Quién es Más'],lie:['Kweli Mbili, Uongo Mmoja','Deux Vérités, un Mensonge','Dos Verdades, una Mentira'],charades:['Igiza','Mimes','Mímica'],five:['Sekunde Tano','Cinq Secondes','Cinco Segundos'],
imposter:['Mdanganyifu','L’Imposteur','El Impostor'],dice:['Dadu na Sarafu','Dés et Pièce','Dados y Moneda'],ttt:['Tic Tac Toe','Morpion','Tres en Raya'],checkers:['Drafti','Dames','Damas'],c4:['Nne Mfululizo','Puissance 4','Cuatro en Raya'],reversi:['Reversi','Reversi','Reversi'],dots:['Nukta na Masanduku','Points et Carrés','Puntos y Cajas'],
mancala:['Bao','Mancala','Mancala'],gomoku:['Tano Mfululizo','Cinq en Ligne','Cinco en Línea'],memory:['Kumbukumbu','Memory','Memoria'],g2048:['2048','2048','2048'],slide:['Fumbo la Kuteleza','Taquin','Puzle Deslizante'],scramble:['Maneno Mchanganyiko','Mots Mêlés','Palabras Revueltas'],
bingo:['Bingo','Bingo','Bingo'],react:['Mbio za Kugusa','Course de Réflexes','Carrera de Reflejos'],rps:['Jiwe Karatasi Mkasi','Pierre Feuille Ciseaux','Piedra Papel Tijera'] };
const gameName = id => id === 'kadi' ? 'Kadi' : (lang !== 'en' && NAMES[id]) ? NAMES[id][LK.indexOf(lang) - 1] : (typeof GAMES !== 'undefined' && GAMES[id] ? GAMES[id].name : id);

// ---------- Sound: small synthesised effects and a looping tune, no audio files ----------
const Snd = {
  ctx: null, mode: +(ls.get('mz-snd') || 2), timer: null, step: 0, url: '', audio: null, // 2 = sounds and music, 1 = sounds only, 0 = muted
  wake() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); if (this.mode === 2 && this.audio && this.audio.paused) this.playTrack(); return; } try { const C = window.AudioContext || window.webkitAudioContext; if (C) this.ctx = new C(); } catch (e) {} this.music(); },
  tone(f, d, type, vol, delay) { if (!this.ctx) return; try { const o = this.ctx.createOscillator(), g = this.ctx.createGain(), at = this.ctx.currentTime + (delay || 0); o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol || .04, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); g.connect(this.ctx.destination); o.start(at); o.stop(at + d + .02); } catch (e) {} },
  sfx(n) { if (!this.mode || !this.ctx) return;
    if (n === 'tap') this.tone(740, .05, 'square', .03);
    else if (n === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, .16, 'square', .05, i * .08));
    else if (n === 'coin') { this.tone(988, .08, 'square', .05); this.tone(1319, .22, 'square', .05, .08); }
    else if (n === 'bad') this.tone(160, .25, 'sawtooth', .05); },
  playTrack() { try { const pr = this.audio.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {} },
  setTrack(url) { url = /^(https:\/\/|music\/)[^\s"'<>]+$/.test(url || '') ? url : ''; if (url === this.url) return; this.url = url; if (this.audio) { try { this.audio.pause(); } catch (e) {} this.audio = null; } this.music(); },
  music() { clearInterval(this.timer); this.timer = null; if (this.audio) { try { this.audio.pause(); } catch (e) {} }
    if (this.mode !== 2) return;
    if (this.url) { try { if (!this.audio) { this.audio = new Audio(this.url); this.audio.loop = true; this.audio.volume = .35; this.audio.onerror = () => { this.url = ''; this.audio = null; this.music(); }; } this.playTrack(); } catch (e) {} return; }
    if (!this.ctx) return;
    const mel = [392, 0, 523, 0, 587, 523, 0, 440, 392, 0, 330, 0, 392, 440, 0, 0, 440, 0, 587, 0, 659, 587, 0, 523, 440, 0, 392, 0, 330, 392, 0, 0], bass = [131, 131, 165, 165, 175, 175, 147, 147];
    this.timer = setInterval(() => { if (document.hidden) return; const i = this.step++ % 32; if (mel[i]) this.tone(mel[i], .17, 'triangle', .028); if (i % 4 === 0) this.tone(bass[(i / 4) % 8], .3, 'sine', .04); }, 210); },
  cycle() { this.mode = (this.mode + 2) % 3; ls.set('mz-snd', String(this.mode)); this.wake(); this.music(); this.sfx('coin'); paintSnd(); }
};
function paintSnd() { const b = $('sndBtn'); if (b) { b.textContent = '♪ ' + ['OFF', 'FX', 'ON'][Snd.mode]; b.setAttribute('aria-label', t(['sndOff', 'sndFx', 'sndAll'][Snd.mode])); } }
document.addEventListener('pointerdown', () => Snd.wake(), { passive: true });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button,a,.ga')) Snd.sfx('tap'); }, true);

// ---------- Avatars ----------
const SKIN = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3a21'], HAIRC = ['#1a1024', '#4a2f1b', '#8b5a2b', '#d9a441', '#c0392b', '#b388ff'],
  SHIRT = ['#ff3fa4', '#2ee6ff', '#ffd23f', '#7ee081', '#ff7a3d', '#b388ff', '#f7f3ff', '#ff5a4d'], BGC = ['#3a1d7a', '#0e7c86', '#a3195b', '#2c3e94', '#7a4a24', '#1f6f43', '#444a5e', '#b8860b'];
const PARTS = { skin: 6, hair: 7, hc: 6, eyes: 4, mouth: 4, acc: 6, shirt: 8, bg: 8 }, PLABEL = { skin: 'skin', hair: 'hair', hc: 'hairc', eyes: 'eyes', mouth: 'mouth', acc: 'acc', shirt: 'shirt', bg: 'bgc' };
const randAvatar = () => { const a = {}; for (const k in PARTS) a[k] = Math.floor(Math.random() * PARTS[k]); return a; };
function avatarSVG(a, size) {
  a = a || {}; const n = k => (((a[k] | 0) % PARTS[k]) + PARTS[k]) % PARTS[k], sk = SKIN[n('skin')], hc = HAIRC[n('hc')], ink = '#1a1024', hair = n('hair');
  const cap = '<path d="M29 42c0-16 9-25 21-25s21 9 21 25c-4-8-10-12-21-12s-17 4-21 12z" fill="' + hc + '"/>';
  const back = hair === 2 ? '<circle cx="50" cy="32" r="27" fill="' + hc + '"/>' : hair === 3 ? '<path d="M26 44c0-19 10-29 24-29s24 10 24 29v32H26z" fill="' + hc + '"/>' : '';
  const front = hair === 1 || hair === 3 ? cap : hair === 4 ? cap + '<circle cx="50" cy="15" r="8" fill="' + hc + '"/>' : hair === 5 ? '<rect x="45" y="9" width="10" height="24" rx="5" fill="' + hc + '"/>'
    : hair === 6 ? cap + [[28, 52], [27, 62], [28, 72], [72, 52], [73, 62], [72, 72]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + hc + '"/>').join('') : '';
  const eyes = ['<circle cx="41" cy="45" r="3" fill="' + ink + '"/><circle cx="59" cy="45" r="3" fill="' + ink + '"/>',
    '<circle cx="41" cy="45" r="5" fill="#fff"/><circle cx="59" cy="45" r="5" fill="#fff"/><circle cx="42" cy="45" r="2.4" fill="' + ink + '"/><circle cx="60" cy="45" r="2.4" fill="' + ink + '"/>',
    '<path d="M37 46q4-5 8 0M55 46q4-5 8 0" fill="none" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>',
    '<circle cx="41" cy="45" r="3" fill="' + ink + '"/><path d="M55 46q4-4 8 0" fill="none" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>'][n('eyes')];
  const mouth = ['<path d="M41 56q9 8 18 0" fill="none" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>', '<path d="M40 55h20q-10 12-20 0z" fill="#fff" stroke="' + ink + '" stroke-width="2"/>',
    '<path d="M43 58h14" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>', '<circle cx="50" cy="58" r="3.5" fill="' + ink + '"/>'][n('mouth')];
  const acc = ['', '<circle cx="41" cy="45" r="7" fill="none" stroke="' + ink + '" stroke-width="2"/><circle cx="59" cy="45" r="7" fill="none" stroke="' + ink + '" stroke-width="2"/><path d="M48 45h4" stroke="' + ink + '" stroke-width="2"/>',
    '<rect x="32" y="40" width="16" height="9" rx="3" fill="' + ink + '"/><rect x="52" y="40" width="16" height="9" rx="3" fill="' + ink + '"/><path d="M48 43h4" stroke="' + ink + '" stroke-width="2"/>',
    '<path d="M28 35c2-15 12-21 22-21s20 6 22 21z" fill="#ff3fa4"/><path d="M50 31h32v5H50z" fill="#c2187a"/>',
    '<path d="M27 37c3-20 43-20 46 0-12-7-34-7-46 0z" fill="#ffd23f"/><circle cx="72" cy="30" r="5" fill="#ff7a3d"/>',
    '<circle cx="29" cy="55" r="3" fill="#ffd23f"/><circle cx="71" cy="55" r="3" fill="#ffd23f"/>'][n('acc')];
  return '<svg class="av" viewBox="0 0 100 100" width="' + (size | 0) + '" height="' + (size | 0) + '" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="' + BGC[n('bg')] + '"/>' + back +
    '<path d="M16 100c0-20 15-30 34-30s34 10 34 30z" fill="' + SHIRT[n('shirt')] + '"/><rect x="43" y="60" width="14" height="14" fill="' + sk + '"/><circle cx="29" cy="47" r="4" fill="' + sk + '"/><circle cx="71" cy="47" r="4" fill="' + sk + '"/><ellipse cx="50" cy="44" rx="21" ry="24" fill="' + sk + '"/>' +
    front + eyes + mouth + acc + '</svg>';
}
const avNode = (a, size) => a ? el('span', { html: avatarSVG(a, size || 28), style: 'display:inline-flex;flex:none' }) : null;

// ---------- Game icons ----------
const tx = (s, fs) => '<text x="24" y="' + (24 + (fs || 16) * .36) + '" text-anchor="middle" font-family="Bungee,Arial Black,sans-serif" font-size="' + (fs || 16) + '" fill="currentColor" stroke="none">' + s + '</text>';
const dot = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="currentColor" stroke="none"/>';
const ICON = {
kadi:'<rect x="11" y="5" width="26" height="38" rx="4"/><path d="M24 14c-6 7-8 9-8 12a4 4 0 0 0 7 2l-2 6h6l-2-6a4 4 0 0 0 7-2c0-3-2-5-8-12z" fill="currentColor" stroke="none"/>',
bottle:'<path d="M21 4h6v10l5 8v20a2 2 0 0 1-2 2H18a2 2 0 0 1-2-2V22l5-8z" transform="rotate(35 24 24)"/>',
wheel:'<circle cx="24" cy="24" r="18"/><path d="M24 6v36M6 24h36M11 11l26 26M37 11L11 37"/>'+dot(24,24,4),
tod:tx('?!',24),duel:'<path d="M9 9l20 20M39 9L19 29M27 33l8 8M21 33l-8 8M13 27l8 8M35 27l-8 8"/>',
hotseat:'<path d="M25 4c1 9 12 12 12 25a13 13 0 0 1-26 0c0-6 3-9 5-13 1 4 3 5 4 6 1-6 2-12 5-18z" fill="currentColor" stroke="none"/>',
never:'<path d="M14 27V13M20 25V7M26 25V7M32 26V11M14 27c0 11 4 16 10 16s12-4 12-13l2-9"/>',rather:'<path d="M24 43V25M24 25L10 11M24 25l14-14M10 19v-8h8M38 19v-8h-8"/>',
likely:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="9"/>'+dot(24,24,3),lie:'<path d="M6 13l5 5 9-10M6 29l5 5 9-10M30 26l12 12M42 26L30 38"/>',
charades:'<circle cx="24" cy="9" r="5"/><path d="M24 14v15M24 20L11 10M24 20l13-10M24 29l-8 14M24 29l8 14"/>',five:'<circle cx="24" cy="28" r="15"/><path d="M24 28V18M19 5h10M24 5v8"/>',
imposter:'<path d="M5 19c7-4 31-4 38 0-1 12-9 19-19 19S6 31 5 19z"/>'+dot(16,24,4)+dot(32,24,4),dice:'<rect x="7" y="7" width="34" height="34" rx="7"/>'+dot(16,16)+dot(32,16)+dot(24,24)+dot(16,32)+dot(32,32),
ttt:'<path d="M18 6v36M30 6v36M6 18h36M6 30h36"/>',checkers:'<ellipse cx="24" cy="17" rx="16" ry="7"/><path d="M8 17v11c0 4 7 7 16 7s16-3 16-7V17"/>',
c4:dot(10,38,5)+dot(19,29,5)+dot(29,19,5)+dot(38,10,5),reversi:'<circle cx="24" cy="24" r="17"/><path d="M24 7a17 17 0 0 1 0 34z" fill="currentColor"/>',
dots:'<path d="M12 12h24v24"/>'+dot(12,12,4)+dot(36,12,4)+dot(12,36,4)+dot(36,36,4),mancala:'<rect x="4" y="13" width="40" height="22" rx="11"/>'+dot(14,24)+dot(24,24)+dot(34,24),
gomoku:dot(8,40,4)+dot(16,32,4)+dot(24,24,4)+dot(32,16,4)+dot(40,8,4),memory:'<rect x="5" y="10" width="19" height="28" rx="3"/><rect x="24" y="12" width="19" height="28" rx="3" fill="currentColor"/>',
g2048:tx('2048',13),slide:'<rect x="6" y="6" width="15" height="15" rx="3"/><rect x="27" y="6" width="15" height="15" rx="3"/><rect x="6" y="27" width="15" height="15" rx="3"/><path d="M34 30v9M30 35l4 4 4-4"/>',
scramble:tx('ABC',17),bingo:'<rect x="6" y="6" width="36" height="36" rx="5"/><path d="M6 18h36M6 30h36M18 6v36M30 6v36"/>'+dot(24,24,4),
ludo:'<rect x="6" y="6" width="36" height="36" rx="5"/><path d="M24 6v36M6 24h36"/>'+dot(15,15,4)+dot(33,33,4)+dot(33,15,4)+dot(15,33,4),
react:'<path d="M27 3L9 27h11l-3 18 20-26H26z" fill="currentColor" stroke="none"/>',rps:'<circle cx="14" cy="16" r="8"/><rect x="26" y="8" width="15" height="17" rx="2"/><path d="M14 44l10-14M34 44L24 30"/>'
};
const icon = id => '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[id] || tx('?', 24)) + '</svg>';
const NAVI = { games: '<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.5h.01M18 14h.01"/>', clans: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  donate: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>', events: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>' };

// ---------- Accounts ----------
let me = null, settings = null, started = false, tab = 'games', cat = 'all', draft = null;
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join(''); }
async function signUp(u, p) {
  const s = await accRef(u).get(); if (s.exists) throw 'taken';
  const salt = Math.random().toString(36).slice(2) + Date.now().toString(36), hash = await sha(salt + ':' + p), now = Date.now();
  await accRef(u).set({ name: u, salt, hash, avatar: randAvatar(), status: 'pending', xp: 0, clan: null, lang, created: now, last: now, partner: { status: 'none' } });
  ls.set('mz-user', u); ls.set('mz-hash', hash);
}
async function signIn(u, p) {
  const s = await accRef(u).get(); if (!s.exists) throw 'wrong'; const a = s.data();
  if (await sha(a.salt + ':' + p) !== a.hash) throw 'wrong';
  ls.set('mz-user', u); ls.set('mz-hash', a.hash);
}
const auth = el('div', { id: 'mzAuth' }), note = el('div', { id: 'mzNote' });
document.body.append(auth, note);
function showAuth(mode) {
  const up = mode === 'up', u = el('input', { id: 'mzUser', maxlength: '14', placeholder: t('user'), 'aria-label': t('user'), autocomplete: 'username', autocapitalize: 'none' }),
    p = el('input', { id: 'mzPin', type: 'password', maxlength: '40', placeholder: t('pin'), 'aria-label': t('pin'), autocomplete: up ? 'new-password' : 'current-password' });
  const sel = el('select', { id: 'mzLang', 'aria-label': t('language') }, LK.map(k => el('option', { value: k, selected: k === lang ? '' : null }, LANGS[k])));
  sel.onchange = () => { lang = sel.value; ls.set('mz-lang', lang); showAuth(mode); };
  const go = el('button', { class: 'go', id: 'mzGo' }, t(up ? 'create' : 'signin'));
  go.onclick = async () => {
    const name = u.value.trim().toLowerCase(), pin = p.value;
    if (!/^[a-z0-9_]{3,14}$/.test(name)) return say(t('userRule')); if (pin.length < 4) return say(t('pinRule'));
    go.disabled = true;
    try { await (up ? signUp(name, pin) : signIn(name, pin)); auth.className = ''; start(name); }
    catch (e) { say(e === 'taken' ? t('taken') : e === 'wrong' ? t('wrong') : t('neterr')); Snd.sfx('bad'); }
    go.disabled = false;
  };
  p.onkeydown = e => { if (e.key === 'Enter') go.onclick(); };
  auth.replaceChildren(el('div', { class: 'acard' }, el('h2', null, t('welcome')), el('p', { class: 'note' }, t('free')), sel, u, p, go,
    el('button', { onclick: () => showAuth(up ? 'in' : 'up') }, t(up ? 'haveAcc' : 'newHere')), el('p', { class: 'note' }, t('userRule') + '. ' + t('pinRule') + '.')));
  auth.className = 'on';
}
function start(u) {
  if (started) return; started = true;
  ls.set('michezo-name', u); ls.set('kadi-nick', u); ls.set('mz-known', '1');
  if (HUB) { try { myName = u; } catch (e) {} }
  ['myname', 'nick'].forEach(id => { const f = $(id); if (f) { f.value = u; f.readOnly = true; } });
  accRef(u).update({ last: Date.now() }).catch(() => {});
  setInterval(() => accRef(u).update({ last: Date.now() }).catch(() => {}), 90000);
  accRef(u).onSnapshot(s => { if (!s.exists) { ls.del('mz-user'); ls.del('mz-hash'); location.reload(); return; } const first = !me; me = Object.assign({ id: u }, s.data());
    if (first && me.lang && LANGS[me.lang] && !ls.get('mz-lang')) lang = me.lang; paintNote(); if (HUB) { if (first) buildShell(); paintMe(); renderPage(); } }, () => {});
  setRef.onSnapshot(s => { settings = s.exists ? s.data() : {}; const m = settings.music || {}, tr = (m.tracks || [])[m.cur]; Snd.setTrack(tr ? tr.url : ''); paintNote(); }, () => {});
}

// ---------- Gifts, receipts and the approval gate ----------
const FLOWERS = { rose: '🌹', sunflower: '🌻', tulip: '🌷', blossom: '🌸', hibiscus: '🌺', bouquet: '💐' };
function paintNote() {
  if (!me) return;
  const g = me.gift, seen = +(ls.get('mz-gift-seen') || 0);
  if (g && g.t && g.t > seen) {
    const b = el('button', { class: 'gold' }, t('thanks'));
    b.onclick = () => { ls.set('mz-gift-seen', String(g.t)); accRef(me.id).update({ thanked: g.t }).catch(() => {}); note.className = ''; paintNote(); };
    note.replaceChildren(el('div', { class: 'acard' }, el('div', { class: 'fl' }, FLOWERS[g.flower] || FLOWERS.rose), el('h2', null, t('giftFor') + ', ' + me.id),
      el('p', { class: 'msg' }, String(g.msg || '').slice(0, 300)), el('p', { class: 'note' }, t('from') + ' ' + String(g.from || 'Michezo').slice(0, 30)), b));
    note.className = 'on gift'; Snd.sfx('win'); return;
  }
  const manager = ls.get('michezo-admin') === '1';
  const locked = !manager && (me.status === 'blocked' || (settings && settings.gate && me.status !== 'ok'));
  if (!locked) { note.className = ''; return; }
  note.replaceChildren(el('div', { class: 'acard' }, el('h2', null, me.status === 'blocked' ? 'Michezo' : t('waitT') + ', ' + me.id), el('p', null, t(me.status === 'blocked' ? 'blocked' : 'wait'))));
  note.className = 'on';
}

// ---------- Points for the player and their clan ----------
let pendXp = 0, xpTimer = null;
function addXp(n) {
  if (!me || !(n > 0)) return; pendXp += n; Snd.sfx('coin'); clearTimeout(xpTimer);
  xpTimer = setTimeout(() => { const k = pendXp; pendXp = 0; accRef(me.id).update({ xp: FV.increment(k) }).catch(() => {});
    if (me.clan) fdb.doc('tables/_clans/list/' + me.clan).update({ pts: FV.increment(k) }).catch(() => {}); }, 2000);
}

window.PL = { sfx: n => Snd.sfx(n), addXp, avNode, me: () => me, avatar: () => me && me.avatar, partnerName: () => me && me.partner && me.partner.status === 'ok' ? me.id : null, afterRender() {}, t };

// ---------- Kadi page: sign-in check only ----------
if (!HUB) {
  const u = ls.get('mz-user');
  if (u && ls.get('mz-hash')) start(u); else location.href = 'index.html';
  return;
}

// ---------- Hub shell: dashboard, menu and pages ----------
const page = el('section', { id: 'page' }); document.querySelector('main').append(page);
const nav = el('nav', { id: 'mzNav', 'aria-label': 'Menu' }); document.body.append(nav);
function setTab(x) { tab = x; if (x === 'clans') loadClans(); if (x === 'donate') loadMine(); if (x === 'events') loadPartner(); paintNav(); renderPage(); PL.afterRender(); window.scrollTo(0, 0); }
function paintNav() { nav.replaceChildren(...['games', 'clans', 'donate', 'events', 'me'].map(k => el('button', { class: tab === k ? 'on' : '', onclick: () => setTab(k),
  html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + NAVI[k] + '</svg>' }, t(k)))); }
PL.afterRender = function () {
  const G = state.game && GAMES[state.game], g = tab === 'games';
  $('home').style.display = g && !G ? 'flex' : 'none'; $('game').style.display = g && G ? 'flex' : 'none'; page.style.display = g ? 'none' : 'flex';
  const tools = document.querySelector('.nav'); if (tools) tools.style.display = g ? '' : 'none';
  if (G) $('gTitle').textContent = gameName(state.game);
};
const CATS = { puzzle: ['memory', 'g2048', 'slide', 'scramble'], crowd: ['bingo', 'react', 'wheel', 'never', 'likely', 'charades', 'imposter', 'five', 'bottle', 'tod'] };
function gameCat(id) { if (id === 'kadi') return 'board'; if (CATS.puzzle.indexOf(id) >= 0) return 'puzzle'; return GAMES[id].cat === 'board' ? 'board' : 'party'; }
function buildDash() {
  const ids = ['kadi', 'ludo'].concat(Object.keys(GAMES).filter(id => id !== 'ludo')).filter(id => cat === 'all' || (cat === 'crowd' ? CATS.crowd.indexOf(id) >= 0 : gameCat(id) === cat));
  $('dash').replaceChildren(
    el('div', { class: 'hello' }, avNode(me && me.avatar, 52), el('div', null, el('b', null, t('hello') + ', ' + (me ? me.id : '')), el('span', null, t('pick')))),
    el('div', { class: 'chips' }, ['all', 'party', 'board', 'puzzle', 'crowd'].map(c => el('button', { class: cat === c ? 'on' : '', onclick: () => { cat = c; buildDash(); } }, t(c)))),
    el('div', { class: 'grid' }, ids.map((id, i) => {
      const col = id === 'kadi' ? '#ff3fa4' : LOOK[id] ? LOOK[id][0] : '#2ee6ff', inner = [el('span', { class: 'gi', html: icon(id) }), gameName(id)];
      return id === 'kadi' ? el('a', { class: 'ga', href: 'kadi.html', style: '--acc:' + col + ';--i:' + i }, inner) : el('button', { class: 'ga', style: '--acc:' + col + ';--i:' + i, onclick: () => openGame(id) }, inner);
    })),
    el('p', { class: 'foot' }, t('dev') + ' ', el('b', null, DEV)));
}
function paintMe() { const b = $('meBtn'); if (b && me) { b.innerHTML = avatarSVG(me.avatar, 40); b.setAttribute('aria-label', t('me')); } }
function buildShell() {
  paintSnd(); paintNav(); buildDash();
  $('sndBtn').onclick = () => Snd.cycle(); $('meBtn').onclick = () => setTab('me');
  const pl = $('pubLbl'); if (pl) pl.textContent = t('pubRoom'); const rt = $('rtitle'); if (rt) rt.placeholder = t('rtitle');
  const pb = $('pubBtn'); if (pb) { pb.textContent = t('findPub'); pb.onclick = listPublic; }
  const rb = $('reportBtn'); if (rb) { rb.textContent = t('report'); rb.onclick = () => { if (!room) return; fdb.collection('tables/_reports/list').add({ room, by: me.id, t: Date.now() }).then(() => say(t('reported'))).catch(() => say(t('neterr'))); }; }
  render();
}
function listPublic() {
  const box = $('pubList'); box.replaceChildren(el('li', null, '…'));
  fdb.collection('tables').where('kind', '==', 'party').where('public', '==', true).get().then(q => {
    const rows = q.docs.map(d => Object.assign({ code: d.id.replace('PARTY-', '') }, d.data())).filter(r => Date.now() - (r.at || 0) < 3 * 3600e3).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 20);
    box.replaceChildren(...(rows.length ? rows.map(r => el('li', null, el('div', { class: 'g' }, (r.meta && r.meta.title) || ('Room ' + r.code), el('small', null, (r.players || []).length + ' ' + t('players') + (r.partner ? ' · ' + t('partner') : ''))),
      el('button', { class: 'gold', onclick: () => { $('rcode').value = r.code; $('rjoin').click(); } }, t('join')))) : [el('li', null, el('span', { class: 'note' }, t('noPub')))]));
  }).catch(() => box.replaceChildren(el('li', null, t('neterr'))));
}

// ---------- Pages ----------
let clans = [], tops = [], myClan = null, mine = [], pdon = [];
const inp = (id, ph, max, extra) => el('input', Object.assign({ id, placeholder: ph, 'aria-label': ph, maxlength: String(max) }, extra || {}));
function loadClans() {
  fdb.collection('tables/_clans/list').orderBy('pts', 'desc').limit(15).get().then(q => { clans = q.docs.map(d => Object.assign({ id: d.id }, d.data())); renderPage(); }).catch(() => {});
  fdb.collection('tables/_accounts/list').orderBy('xp', 'desc').limit(10).get().then(q => { tops = q.docs.map(d => Object.assign({ id: d.id }, d.data())); renderPage(); }).catch(() => {});
  if (me && me.clan) fdb.doc('tables/_clans/list/' + me.clan).get().then(s => { myClan = s.exists ? Object.assign({ id: s.id }, s.data()) : null; renderPage(); }).catch(() => {}); else myClan = null;
}
function loadMine() { fdb.collection('tables/_donations/list').where('user', '==', me.id).get().then(q => { mine = q.docs.map(d => d.data()).sort((a, b) => b.t - a.t); renderPage(); }).catch(() => {}); }
function loadPartner() { if (!PL.partnerName()) return; fdb.collection('tables/_donations/list').where('partner', '==', me.id).get().then(q => { pdon = q.docs.map(d => d.data()).sort((a, b) => b.t - a.t); renderPage(); }).catch(() => {}); }
const donRow = d => el('li', null, el('div', { class: 'g' }, 'KES ' + d.amount, el('small', null, new Date(d.t).toLocaleDateString() + (d.room ? ' · Room ' + d.room : '') + (d.user && tab === 'events' ? ' · ' + d.user : '') + (d.receipt ? ' · ' + d.receipt : ''))),
  el('span', { class: 'pill ' + (d.status === 'received' ? 'ok' : 'wait') }, t(d.status === 'received' ? 'received' : 'promised')));

function pageClans() {
  const out = [];
  if (me.clan && myClan) out.push(el('div', { class: 'pbox' }, el('h2', null, myClan.name + ' [' + myClan.id + ']'), myClan.motto ? el('p', null, myClan.motto) : null,
    el('div', { class: 'big-num' }, (myClan.pts || 0) + ' ', el('small', { style: 'font:700 12px var(--body);color:var(--mute)' }, t('points'))),
    el('h3', null, (myClan.members || []).length + ' ' + t('members')), el('ul', { class: 'lst' }, (myClan.members || []).map(m => el('li', null, el('div', { class: 'g' }, m + (m === myClan.owner ? ' ★' : ''))))),
    el('button', { onclick: () => { const id = me.clan; fdb.doc('tables/_clans/list/' + id).update({ members: FV.arrayRemove(me.id) }).catch(() => {}); accRef(me.id).update({ clan: null }).then(() => { myClan = null; loadClans(); }); } }, t('leave'))));
  else out.push(el('div', { class: 'pbox' }, el('h2', null, t('mkClan')), el('p', { class: 'note' }, t('clanInfo')), inp('cName', t('cname'), 20), inp('cTag', t('ctag'), 5, { autocapitalize: 'characters' }), inp('cMotto', t('motto'), 60),
    el('button', { class: 'go', onclick: async () => {
      const name = $('cName').value.trim(), tag = $('cTag').value.trim().toUpperCase(), motto = $('cMotto').value.trim();
      if (name.length < 3 || !/^[A-Z]{2,5}$/.test(tag)) return say(t('fill'));
      try { const r = fdb.doc('tables/_clans/list/' + tag); if ((await r.get()).exists) return say(t('tagTaken'));
        await r.set({ name, motto, owner: me.id, members: [me.id], pts: 0, created: Date.now() }); await accRef(me.id).update({ clan: tag }); Snd.sfx('win'); setTimeout(loadClans, 50); } catch (e) { say(t('neterr')); }
    } }, t('createClan'))));
  out.push(el('div', { class: 'pbox' }, el('h2', null, t('topClans')), el('ul', { class: 'lst' }, clans.length ? clans.map((c, i) => el('li', null, el('div', { class: 'g' }, (i + 1) + '. ' + c.name + ' [' + c.id + ']', el('small', null, (c.pts || 0) + ' ' + t('points') + ' · ' + (c.members || []).length + ' ' + t('members'))),
    !me.clan && (c.members || []).length < 50 ? el('button', { class: 'gold', onclick: () => { fdb.doc('tables/_clans/list/' + c.id).update({ members: FV.arrayUnion(me.id) }).then(() => accRef(me.id).update({ clan: c.id })).then(() => setTimeout(loadClans, 50)).catch(() => say(t('neterr'))); } }, t('join')) : null)) : el('li', null, el('span', { class: 'note' }, t('none'))))));
  out.push(el('div', { class: 'pbox' }, el('h2', null, t('topPlayers')), el('ul', { class: 'lst' }, tops.length ? tops.map((p, i) => el('li', null, avNode(p.avatar, 30), el('div', { class: 'g' }, (i + 1) + '. ' + p.id + (p.clan ? ' [' + p.clan + ']' : ''), el('small', null, (p.xp || 0) + ' ' + t('points'))))) : el('li', null, el('span', { class: 'note' }, t('none'))))));
  return out;
}
function pageDonate() {
  const partner = (typeof state !== 'undefined' && room && state.meta && state.meta.partner) || null;
  const amt = inp('dAmt', t('amount'), 7, { inputmode: 'numeric' });
  return [el('div', { class: 'pbox' }, el('h2', null, t('donT')), el('p', null, t('donText')),
    partner ? el('p', { class: 'note' }, t('evNote')) : null, amt,
    el('div', { class: 'row' }, [50, 100, 200, 500, 1000].map(v => el('button', { onclick: () => { amt.value = v; } }, v))),
    el('h3', null, t('how')), el('p', null, t('step1')), el('p', null, t('step2')),
    el('div', { class: 'mpesa' }, el('small', null, 'M-PESA · Send Money'), el('b', null, PHONE), el('button', { class: 'gold', onclick: () => { navigator.clipboard.writeText(PHONE).then(() => say(t('copied'))).catch(() => say(PHONE)); } }, t('copy'))),
    el('p', null, t('step3')),
    el('button', { class: 'go', id: 'dSend', onclick: () => {
      const v = Math.floor(+amt.value); if (!(v >= 1)) return say(t('enterAmt'));
      fdb.collection('tables/_donations/list').add({ user: me.id, amount: Math.min(v, 1000000), room: room || null, partner, status: 'promised', t: Date.now() }).then(() => { say(t('pledged')); Snd.sfx('win'); amt.value = ''; setTimeout(loadMine, 50); }).catch(() => say(t('neterr')));
    } }, t('sent'))),
    el('div', { class: 'pbox' }, el('h2', null, t('yours')), el('ul', { class: 'lst' }, mine.length ? mine.map(donRow) : el('li', null, el('span', { class: 'note' }, t('none')))))];
}
function pageEvents() {
  const st = (me.partner && me.partner.status) || 'none';
  if (st === 'ok') { const rec = pdon.filter(d => d.status === 'received'), sum = rec.reduce((a, d) => a + (d.amount || 0), 0), share = rec.reduce((a, d) => a + (d.share || 0), 0);
    return [el('div', { class: 'pbox' }, el('h2', null, t('partner') + ': ' + (me.partner.org || me.id)), el('p', null, t('evHow')), el('button', { class: 'go', onclick: () => { setTab('games'); openOv('roomOv'); } }, t('newEvent'))),
      el('div', { class: 'pbox' }, el('h2', null, t('share')), el('div', { class: 'big-num' }, 'KES ' + share), el('p', { class: 'note' }, t('received') + ': KES ' + sum + ' · ' + t('promised') + ': ' + pdon.filter(d => d.status !== 'received').length),
        el('h3', null, t('evDon')), el('ul', { class: 'lst' }, pdon.length ? pdon.map(donRow) : el('li', null, el('span', { class: 'note' }, t('none')))))]; }
  if (st === 'pending') return [el('div', { class: 'pbox' }, el('h2', null, t('evT')), el('p', null, t('applied')), el('span', { class: 'pill wait', style: 'align-self:flex-start' }, t('promised')))];
  return [el('div', { class: 'pbox' }, el('h2', null, t('evT')), el('p', null, t('evText')), st === 'rejected' ? el('p', { class: 'note' }, t('rejected')) : null,
    inp('pOrg', t('org'), 40), el('textarea', { id: 'pAbout', rows: '3', maxlength: '200', placeholder: t('about'), 'aria-label': t('about') }), inp('pPhone', t('phone'), 15, { inputmode: 'tel' }),
    el('button', { class: 'go', onclick: () => { const org = $('pOrg').value.trim(), about = $('pAbout').value.trim(), phone = $('pPhone').value.trim(); if (!org || !about || phone.length < 7) return say(t('fill'));
      accRef(me.id).update({ partner: { status: 'pending', org, about, phone, t: Date.now() } }).then(() => say(t('applied'))).catch(() => say(t('neterr'))); } }, t('apply')))];
}
function pageMe() {
  if (!draft) draft = Object.assign({}, me.avatar);
  const prev = el('span', { html: avatarSVG(draft, 110) }), redo = () => { prev.innerHTML = avatarSVG(draft, 110); };
  const sel = el('select', { 'aria-label': t('language') }, LK.map(k => el('option', { value: k, selected: k === lang ? '' : null }, LANGS[k])));
  sel.onchange = () => { lang = sel.value; ls.set('mz-lang', lang); accRef(me.id).update({ lang }).catch(() => {}); sel.blur(); draft = null; buildShell(); renderPage(); };
  return [el('div', { class: 'pbox' }, el('h2', null, me.id + (me.clan ? ' [' + me.clan + ']' : '')), el('p', { class: 'note' }, (me.xp || 0) + ' ' + t('points') + (PL.partnerName() ? ' · ' + t('partner') : '')),
      el('h3', null, t('avatar')), el('div', { class: 'avEd' }, prev, el('div', { class: 'opts' }, Object.keys(PARTS).map(k => el('button', { onclick: () => { draft[k] = ((draft[k] | 0) + 1) % PARTS[k]; redo(); } }, t(PLABEL[k]))))),
      el('div', { class: 'row' }, el('button', { onclick: () => { draft = randAvatar(); redo(); } }, t('random')), el('button', { class: 'go', onclick: () => { const a = Object.assign({}, draft);
        accRef(me.id).update({ avatar: a }).then(() => { say(t('saved')); if (room) act(s => { s.av = s.av || {}; s.av[me.id] = a; }); buildDash(); }).catch(() => say(t('neterr'))); } }, t('save')))),
    el('div', { class: 'pbox' }, el('h3', null, t('language')), sel, el('h3', null, t('sound')), el('button', { onclick: () => { Snd.cycle(); renderPage(); } }, t(['sndOff', 'sndFx', 'sndAll'][Snd.mode]))),
    el('div', { class: 'pbox' }, el('h2', null, t('contact')), el('p', null, el('a', { href: 'tel:+254' + PHONE.slice(1), style: 'color:var(--cyan);font-weight:700' }, PHONE)), el('p', null, el('a', { href: 'mailto:' + EMAIL, style: 'color:var(--cyan);font-weight:700' }, EMAIL)),
      el('p', { class: 'note' }, t('dev') + ' ' + DEV)),
    el('button', { onclick: () => { ls.del('mz-user'); ls.del('mz-hash'); location.reload(); } }, t('logout'))];
}
function renderPage() {
  if (!me || tab === 'games') return;
  // keep what the person is typing: only rebuild when no field inside the page has focus
  if (page.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  page.replaceChildren(...(tab === 'clans' ? pageClans() : tab === 'donate' ? pageDonate() : tab === 'events' ? pageEvents() : pageMe()).filter(Boolean), el('p', { class: 'foot' }, t('dev') + ' ', el('b', null, DEV)));
}

// ---------- Boot ----------
(async function () {
  const u = ls.get('mz-user'), hsh = ls.get('mz-hash');
  if (u && hsh) { try { const s = await accRef(u).get(); if (s.exists && s.data().hash === hsh) return start(u); } catch (e) { return start(u); } }
  showAuth(ls.get('mz-known') ? 'in' : 'up');
})();
})();
