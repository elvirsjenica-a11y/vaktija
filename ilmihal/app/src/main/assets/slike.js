/* Slike uz pitanja – crtane SVG ilustracije (bez prikaza ljudi) */
var SLIKE = (function () {
  var G = '<defs>' +
    '<linearGradient id="nebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2b55"/><stop offset="1" stop-color="#2d6aa0"/></linearGradient>' +
    '<linearGradient id="dan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c66b"/><stop offset="1" stop-color="#fbe6b5"/></linearGradient>' +
    '<linearGradient id="noc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050d24"/><stop offset="1" stop-color="#1b2f63"/></linearGradient>' +
    '<linearGradient id="zlato" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#c9a227"/></linearGradient>' +
    '<linearGradient id="more" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7fb0"/><stop offset="1" stop-color="#0b3c63"/></linearGradient>' +
    '<radialGradient id="sjaj"><stop offset="0" stop-color="#fff8d6"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient>' +
    '</defs>';
  function svg(body) { return '<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' + G + body + '</svg>'; }
  function zvijezde(n) {
    var s = '', i, x, y;
    for (i = 0; i < n; i++) { x = (i * 67) % 300; y = (i * 29) % 110; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 3 ? 1 : 1.8) + '" fill="#fff" opacity=".8"/>'; }
    return s;
  }
  var S = {};
  S.kaba = svg('<rect width="300" height="200" fill="url(#dan)"/><circle cx="240" cy="45" r="22" fill="#fff3c4"/>' +
    '<rect y="150" width="300" height="50" fill="#e8dcc0"/><ellipse cx="150" cy="160" rx="140" ry="18" fill="#f3ead6"/>' +
    '<polygon points="105,70 195,70 210,150 90,150" fill="#151515"/><polygon points="195,70 225,62 235,140 210,150" fill="#2b2b2b"/>' +
    '<polygon points="104,88 196,88 198,98 102,98" fill="url(#zlato)"/><polygon points="196,88 226,80 227,90 198,98" fill="#b8901f"/>' +
    '<rect x="160" y="112" width="18" height="32" fill="url(#zlato)"/>');
  S.dzamija = svg('<rect width="300" height="200" fill="url(#nebo)"/>' + zvijezde(18) +
    '<path d="M228 40a16 16 0 1 0 10 28a13 13 0 1 1 -10 -28z" fill="#ffe08a"/>' +
    '<rect y="165" width="300" height="35" fill="#173d36"/>' +
    '<path d="M95 165v-55h110v55z" fill="#f4ecd8"/><path d="M105 110a45 45 0 0 1 90 0z" fill="#2f8f6f"/>' +
    '<rect x="148" y="52" width="4" height="14" fill="url(#zlato)"/><circle cx="150" cy="50" r="4" fill="url(#zlato)"/>' +
    '<path d="M138 165v-30a12 12 0 0 1 24 0v30z" fill="#7a5a2b"/>' +
    '<rect x="222" y="70" width="14" height="95" fill="#f4ecd8"/><polygon points="222,70 236,70 229,40" fill="#2f8f6f"/><rect x="219" y="95" width="20" height="5" fill="#c9a227"/>' +
    '<rect x="64" y="70" width="14" height="95" fill="#f4ecd8"/><polygon points="64,70 78,70 71,40" fill="#2f8f6f"/><rect x="61" y="95" width="20" height="5" fill="#c9a227"/>');
  S.kuran = svg('<rect width="300" height="200" fill="#123a2f"/><circle cx="150" cy="80" r="90" fill="url(#sjaj)" opacity=".35"/>' +
    '<path d="M70 150l80 -30l80 30l-80 25z" fill="#6b4a22"/><path d="M70 150l80 25v12l-80 -25z" fill="#4f3516"/><path d="M230 150l-80 25v12l80 -25z" fill="#5a3d1a"/>' +
    '<path d="M80 60q35 -12 70 6v80q-35 -16 -70 -6z" fill="#fdf6e3"/><path d="M220 60q-35 -12 -70 6v80q35 -16 70 -6z" fill="#f6ecd2"/>' +
    '<path d="M80 60q35 -12 70 6v80q-35 -16 -70 -6z" fill="none" stroke="#c9a227" stroke-width="3"/><path d="M220 60q-35 -12 -70 6v80q35 -16 70 -6z" fill="none" stroke="#c9a227" stroke-width="3"/>' +
    '<g stroke="#2f6f5a" stroke-width="2.4" stroke-linecap="round"><path d="M92 80h46M92 92h46M92 104h46M92 116h40"/><path d="M162 80h46M162 92h46M162 104h46M168 116h40"/></g>');
  S.mjesec = svg('<rect width="300" height="200" fill="url(#noc)"/>' + zvijezde(30) +
    '<path d="M150 30a55 55 0 1 0 38 95a45 45 0 1 1 -38 -95z" fill="url(#zlato)"/>' +
    '<polygon points="205,60 211,76 228,76 214,86 219,102 205,92 191,102 196,86 182,76 199,76" fill="#ffe08a"/>' +
    '<rect y="175" width="300" height="25" fill="#0a1a33"/><path d="M0 175h40v-20h10v20h60v-30a15 15 0 0 1 30 0v30h120v-14h8v14h32z" fill="#0a1a33"/>');
  S.abdest = svg('<rect width="300" height="200" fill="#d9eef5"/><rect y="160" width="300" height="40" fill="#8fc3d6"/>' +
    '<path d="M110 160c-20 0 -25 -60 -5 -80h50c20 20 15 80 -5 80z" fill="url(#zlato)"/><rect x="118" y="62" width="34" height="20" rx="4" fill="#b8901f"/>' +
    '<path d="M150 95l45 -30l6 6l-40 35z" fill="#c9a227"/><path d="M102 95q-25 5 -20 35q5 -20 22 -22z" fill="#b8901f"/>' +
    '<g fill="#2d8fd1"><path d="M210 80q8 14 0 20q-8 -6 0 -20z"/><path d="M222 105q8 14 0 20q-8 -6 0 -20z"/><path d="M206 125q8 14 0 20q-8 -6 0 -20z"/><path d="M228 140q8 14 0 20q-8 -6 0 -20z"/></g>');
  S.sedzada = svg('<rect width="300" height="200" fill="#efe3c8"/>' +
    '<rect x="85" y="15" width="130" height="175" rx="6" fill="#8e1f2a"/><rect x="93" y="23" width="114" height="159" fill="none" stroke="#e7c35a" stroke-width="3"/>' +
    '<path d="M110 170v-90a40 40 0 0 1 80 0v90z" fill="#5c0f18" stroke="#e7c35a" stroke-width="3"/>' +
    '<circle cx="150" cy="95" r="10" fill="#e7c35a"/><path d="M120 150h60M120 160h60" stroke="#e7c35a" stroke-width="2"/>' +
    '<g stroke="#e7c35a" stroke-width="2"><path d="M85 190v6M95 190v6M105 190v6M115 190v6M125 190v6M135 190v6M145 190v6M155 190v6M165 190v6M175 190v6M185 190v6M195 190v6M205 190v6"/></g>');
  S.nur = svg('<rect width="300" height="200" fill="url(#nebo)"/>' +
    '<g fill="#fff6cf" opacity=".35"><polygon points="150,100 40,0 80,0"/><polygon points="150,100 120,0 180,0"/><polygon points="150,100 220,0 260,0"/><polygon points="150,100 300,40 300,80"/><polygon points="150,100 0,40 0,80"/></g>' +
    '<circle cx="150" cy="100" r="70" fill="url(#sjaj)"/><circle cx="150" cy="100" r="22" fill="#fffbe8"/>' +
    '<g fill="#fff" opacity=".9"><ellipse cx="60" cy="170" rx="60" ry="18"/><ellipse cx="240" cy="172" rx="70" ry="18"/><ellipse cx="150" cy="185" rx="80" ry="16"/></g>');
  S.svitak = svg('<rect width="300" height="200" fill="#3a2a17"/>' +
    '<rect x="70" y="45" width="160" height="110" fill="#f3e2b8"/><rect x="58" y="35" width="16" height="130" rx="8" fill="#a8742f"/><rect x="226" y="35" width="16" height="130" rx="8" fill="#a8742f"/>' +
    '<g stroke="#7a5a2b" stroke-width="2.5" stroke-linecap="round"><path d="M90 70h120M90 85h120M90 100h120M90 115h120M90 130h90"/></g>' +
    '<circle cx="66" cy="35" r="6" fill="url(#zlato)"/><circle cx="234" cy="35" r="6" fill="url(#zlato)"/><circle cx="66" cy="165" r="6" fill="url(#zlato)"/><circle cx="234" cy="165" r="6" fill="url(#zlato)"/>');
  S.ladja = svg('<rect width="300" height="200" fill="#5c7a93"/><path d="M0 0h300v80c-60 -20 -120 10 -180 -5s-90 10 -120 5z" fill="#3e5870"/>' +
    '<path d="M60 120h180l-25 40h-130z" fill="#7a4a1f"/><rect x="95" y="85" width="110" height="35" fill="#9a6230"/><polygon points="90,85 210,85 150,60" fill="#5e3815"/>' +
    '<g fill="#2b6d96"><path d="M0 150q25 -15 50 0t50 0t50 0t50 0t50 0t50 0v50h-300z"/></g><path d="M0 168q25 -12 50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#bfe3f5" stroke-width="3"/>');
  S.riba = svg('<rect width="300" height="200" fill="url(#more)"/>' +
    '<g fill="#bfe3f5" opacity=".5"><circle cx="60" cy="40" r="5"/><circle cx="75" cy="25" r="3"/><circle cx="250" cy="150" r="4"/></g>' +
    '<path d="M50 100q60 -60 160 0q-100 60 -160 0z" fill="#2a4f6e"/><path d="M205 100l55 -35v70z" fill="#2a4f6e"/><circle cx="85" cy="92" r="6" fill="#fff"/><circle cx="85" cy="92" r="3" fill="#000"/>' +
    '<path d="M110 75q20 25 0 50" stroke="#4d7ea6" stroke-width="3" fill="none"/>' +
    '<path d="M0 30q40 -10 80 0t80 0t80 0t80 0" fill="none" stroke="#bfe3f5" stroke-width="2" opacity=".6"/>');
  S.pecina = svg('<rect width="300" height="200" fill="url(#noc)"/>' + zvijezde(16) +
    '<path d="M0 200l60 -110l50 30l50 -80l70 70l70 -20v110z" fill="#5a4630"/><path d="M135 200v-55a22 22 0 0 1 44 0v55z" fill="#1a120a"/>' +
    '<circle cx="157" cy="150" r="30" fill="url(#sjaj)" opacity=".8"/>');
  S.hurme = svg('<rect width="300" height="200" fill="#f6e4c2"/>' +
    '<rect x="235" y="40" width="12" height="160" fill="#7a5a2b"/><g fill="#3d8c55"><path d="M241 40q-40 -10 -60 20q30 -15 60 -20z"/><path d="M241 40q40 -10 55 20q-30 -15 -55 -20z"/><path d="M241 40q-20 -35 -50 -30q30 5 50 30z"/><path d="M241 40q25 -35 55 -25q-35 0 -55 25z"/></g>' +
    '<ellipse cx="115" cy="150" rx="85" ry="22" fill="#c9a227"/><ellipse cx="115" cy="145" rx="75" ry="16" fill="#e6c55c"/>' +
    '<g fill="#6b2f12"><ellipse cx="85" cy="138" rx="14" ry="8"/><ellipse cx="112" cy="134" rx="14" ry="8"/><ellipse cx="140" cy="138" rx="14" ry="8"/><ellipse cx="98" cy="126" rx="14" ry="8"/><ellipse cx="126" cy="124" rx="14" ry="8"/></g>' +
    '<rect x="175" y="95" width="26" height="45" rx="5" fill="#bfe3f5" opacity=".8"/>');
  S.fenjer = svg('<rect width="300" height="200" fill="url(#noc)"/>' + zvijezde(20) +
    '<path d="M150 10v25" stroke="#c9a227" stroke-width="3"/><circle cx="150" cy="38" r="6" fill="url(#zlato)"/>' +
    '<polygon points="125,50 175,50 185,65 115,65" fill="url(#zlato)"/><path d="M118 65h64l-8 85h-48z" fill="#ffcf6b" opacity=".95"/>' +
    '<path d="M150 65v85M128 65l6 85M172 65l-6 85" stroke="#9c7716" stroke-width="3"/><circle cx="150" cy="105" r="40" fill="url(#sjaj)" opacity=".7"/>' +
    '<polygon points="120,150 180,150 170,165 130,165" fill="url(#zlato)"/>');
  S.zekat = svg('<rect width="300" height="200" fill="#e9f3ea"/>' +
    '<g><ellipse cx="110" cy="150" rx="40" ry="12" fill="#b8901f"/><rect x="70" y="120" width="80" height="30" fill="#c9a227"/><ellipse cx="110" cy="120" rx="40" ry="12" fill="#ffe08a"/></g>' +
    '<g><ellipse cx="185" cy="150" rx="40" ry="12" fill="#b8901f"/><rect x="145" y="95" width="80" height="55" fill="#c9a227"/><ellipse cx="185" cy="95" rx="40" ry="12" fill="#ffe08a"/></g>' +
    '<text x="185" y="102" font-size="16" text-anchor="middle" fill="#8a6a12" font-weight="bold">2,5%</text>' +
    '<path d="M60 60q20 -30 50 -10l20 10" stroke="#2f8f6f" stroke-width="5" fill="none" stroke-linecap="round"/>');
  S.medina = svg('<rect width="300" height="200" fill="url(#dan)"/><rect y="160" width="300" height="40" fill="#e3d3a8"/>' +
    '<rect x="60" y="110" width="180" height="50" fill="#f6efe0"/><path d="M110 110a40 40 0 0 1 80 0z" fill="#1f8a4c"/><circle cx="150" cy="66" r="4" fill="url(#zlato)"/>' +
    '<rect x="40" y="60" width="14" height="100" fill="#f6efe0"/><polygon points="40,60 54,60 47,30" fill="#c9a227"/>' +
    '<rect x="246" y="60" width="14" height="100" fill="#f6efe0"/><polygon points="246,60 260,60 253,30" fill="#c9a227"/>' +
    '<g fill="#3d8c55"><path d="M20 160q0 -40 8 -60q8 20 8 60z"/><path d="M272 160q0 -40 8 -60q8 20 8 60z"/></g>');
  S.deva = svg('<rect width="300" height="200" fill="url(#dan)"/><circle cx="70" cy="50" r="24" fill="#fff1c1"/>' +
    '<path d="M0 160q75 -30 150 0t150 0v40h-300z" fill="#e0b86a"/><path d="M0 175q75 -20 150 0t150 0v25h-300z" fill="#d0a352"/>' +
    '<g fill="#6b4a22"><path d="M150 140q5 -40 25 -40q15 0 18 20q10 -15 20 0q5 20 -5 30h-58z"/><path d="M208 110q15 -5 20 -25q5 -8 12 0q-2 25 -22 35z"/>' +
    '<rect x="155" y="140" width="6" height="30"/><rect x="170" y="140" width="6" height="30"/><rect x="190" y="140" width="6" height="30"/><rect x="202" y="140" width="6" height="30"/></g>');
  S.sat = svg('<rect width="300" height="200" fill="#0f3550"/>' +
    '<circle cx="150" cy="100" r="70" fill="#fdf6e7" stroke="url(#zlato)" stroke-width="10"/>' +
    '<g stroke="#173d36" stroke-width="4" stroke-linecap="round"><path d="M150 45v10M150 145v10M95 100h10M195 100h10"/><path d="M150 100v-38M150 100l28 18"/></g><circle cx="150" cy="100" r="6" fill="#c9a227"/>');
  S.knjiga = svg('<rect width="300" height="200" fill="#1a4f80"/>' +
    '<rect x="90" y="40" width="120" height="130" rx="6" fill="#0f6b4f"/><rect x="98" y="48" width="104" height="114" fill="none" stroke="url(#zlato)" stroke-width="3"/>' +
    '<polygon points="150,70 158,92 182,92 163,106 170,128 150,114 130,128 137,106 118,92 142,92" fill="url(#zlato)"/>' +
    '<rect x="200" y="40" width="12" height="130" fill="#f3e2b8"/>');
  return S;
})();

function slikaZa(p) {
  var t = p.p + ' ' + p.t, k = p.k;
  if (/lađ|Nuh/i.test(t)) return 'ladja';
  if (/rib|Junus/i.test(t)) return 'riba';
  if (/pećin|Hira|Sevr/i.test(t)) return 'pecina';
  if (/melek|Džibril|Azrail|Israfil|Mikail|Munker|Kiramen|nur/i.test(t)) return 'nur';
  if (/Tevrat|Zebur|Indžil|svit/i.test(t)) return 'svitak';
  if (/Kab|kibl|hadž|Arefat|Crni kamen|ihram/i.test(t)) return 'kaba';
  if (/zekat|nisab|imet|novac|trgovin/i.test(t)) return 'zekat';
  if (/iftar|sehur|hurm|obrok/i.test(t)) return 'hurme';
  if (/ramazan|post|Kadr|bajram|fitr|mjesec/i.test(t)) return 'mjesec';
  if (/abdest|gusul|tejemmum|mesh|nužd|lice/i.test(t)) return 'abdest';
  if (/ezan|mujezin|džamij|mesdžid|džum|minber|mihrab/i.test(t)) return 'dzamija';
  if (/namaz|rekat|sedžd|ruku|tekbir|selam|vitr|teravij/i.test(t)) return 'sedzada';
  if (/Medin|Jesrib|Ensar|muhadžir|ukopan/i.test(t)) return 'medina';
  if (/hidžr|deva|Kasva|Šam|karavan|Abesinij|Taif|pohod|bitk|Bedr|Uhud|Hendek|Hunejn|Tebuk/i.test(t)) return 'deva';
  if (/godin|vakat|dan |noć|vrijem/i.test(t)) return 'sat';
  if (/Kur'?an|sur|ajet|džuz|objav|Ikre|hafiz/i.test(t)) return 'kuran';
  var d = { vj: 'nur', is: 'knjiga', ku: 'kuran', po: 'svitak', ab: 'abdest', na: 'sedzada', ra: 'mjesec', si: 'fenjer' };
  return d[k] || 'fenjer';
}
