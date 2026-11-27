// Original orthographic illustration. Cabinet references: https://xikii.com/products/ff07
// Each face is drawn in millimetre coordinates before projection. Component
// shapes are representative so arbitrary part names need never enter the SVG.
let instance = 0;

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const placed = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const rect = (x, y, w, h, fill, radius = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`;
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const round = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const metal = 'url(#ff-metal)';
const edge = 'url(#ff-edge)';
const blade = 'url(#ff-blade)';
const lining = '#14191e';
const partNames = {
  gpu: 'Graphics card', board: 'Mini-ITX motherboard', cpu: 'Processor',
  cooler: 'Low-profile CPU cooler', ram: 'Memory', storage: 'Storage', psu: 'Power supply',
};

function component(key, art) {
  return `<g class="ff-component" tabindex="0" role="img" data-part="${key}" aria-label="${partNames[key]}"><title>${partNames[key]}</title>${art}</g>`;
}

function screw(x, y, r = 2) {
  return placed(x, y, `<circle r="${r}" fill="url(#ff-bolt)"/><path d="M-1 0l.5-.8h1L1 0l-.5.8h-1z" fill="#141719"/>`);
}

function gradient(name, colors, direction = 'x2="1" y2="1"') {
  return `<linearGradient id="ff-${name}" ${direction}>${colors.map(([offset, color]) =>
    `<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`;
}

function materials(silver, white) {
  const frame = silver ? ['#fbfcfa', '#b7bfca', '#dde1e4', '#7d8790'] :
    ['#51565b', '#282d32', '#3e4247', '#161a20'];
  const rim = silver ? ['#88959f', '#fff', '#9ca5af', '#59636c'] :
    ['#393e44', '#9b9da0', '#44494e', '#1e2126'];
  return `<defs>
    ${gradient('metal', frame.map((c, i) => [i / 3, c]))}
    ${gradient('edge', rim.map((c, i) => [i / 3, c]), 'x2=".25" y2="1"')}
    ${gradient('shroud', white ? [[0,'#fbfbf6'],[.38,'#d6d6d2'],[.7,'#fff'],[1,'#9ba0a7']] :
      [[0,'#85888c'],[.36,'#383c42'],[.58,'#56595f'],[1,'#22242c']])}
    ${gradient('blade', white ? [[0,'#f6f5f1'],[.55,'#d0d1d1'],[1,'#92979d']] :
      [[0,'#676d75'],[.48,'#353941'],[1,'#15181d']])}
    ${gradient('rotor', [[0,'#646a72'],[.45,'#383f47'],[1,'#191d22']])}
    ${gradient('bolt', [[0,'#dddfe2'],[.48,'#747d86'],[1,'#363c42']])}
    ${gradient('light', [[0,'#6378e8'],[.38,'#9abaff'],[.7,'#987bec'],[1,'#615baf']], 'x2="1" y2="0"')}
    <radialGradient id="ff-shadow"><stop stop-color="#11161c" stop-opacity=".32"/><stop offset=".63" stop-color="#161c22" stop-opacity=".15"/><stop offset="1" stop-color="#151a20" stop-opacity="0"/></radialGradient>
    <pattern id="ff-fins" width="3.4" height="4" patternUnits="userSpaceOnUse"><rect width="3.4" height="4" fill="#15191e"/><path d="M.6 0v4" stroke="#626970" stroke-width=".85"/></pattern>
    <pattern id="ff-grain" width="18" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h11m2 2h5" stroke="white" stroke-width=".35" opacity=".19"/></pattern>
    <pattern id="ff-vents" width="7" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect x="1" width="3.7" height="6" fill="#12161b"/><path d="M5 0v6" stroke="#a1a6ab" stroke-width=".55"/></pattern>
    <clipPath id="ff-cooler-section"><path d="M237 34h127v125H237z M300 95l-66-16v55z" clip-rule="evenodd"/></clipPath>
  </defs>`;
}

function fan(x, y, radius, gpu = false, reverse = false) {
  const vanes = repeat(9, i => `<g transform="rotate(${i * 40})">
    <path d="M-5-12C-18-19-22-31-17-41Q-5-48 9-45C0-34 1-24 9-13Q4-9-5-12Z" fill="${gpu ? blade : 'url(#ff-rotor)'}"/>
    <path d="M-16-40Q-7-46 8-45" fill="none" stroke="#d7dadd" stroke-width=".7" opacity=".6"/></g>`);
  return `<g transform="translate(${x} ${y}) scale(${radius / 50})">
    ${round(0,0,50,edge)}${round(0,0,48,'#0c1014')}${round(0,0,45,'url(#ff-fins)')}
    <g transform="scale(${reverse ? -1 : 1} 1)">${vanes}</g>
    <circle r="46" fill="none" stroke="${gpu ? 'url(#ff-shroud)' : '#535961'}" stroke-width="1.9"/>
    ${round(0,0,13.3,edge)}${round(0,0,12,'url(#ff-rotor)')}
    <path d="M-7 4l9-11h4L-3 4zm5 3L7-4h2L1 7z" fill="#d4d9dc" opacity=".85"/>
  </g>`;
}

function graphicsCard() {
  const shell = 'M31 44l8-8h331l10 9v127l-9 9H38l-9-8z';
  return component('gpu', `
    ${path(shell,'#080b10')}
    ${path('M30 40l8-7h333l9 8v126l-8 8H38l-8-7z','url(#ff-shroud)')}
    ${rect(34,40,342,129,'url(#ff-fins)',9)}
    ${path('M35 38h101l26 31-16 1-23-22H42zm113 0h99l-21 16h-60zm108 0h111l7 7-8 1h-88l-21 18-13-1zM39 165h83l27-23 14 1-24 26H39zm113 4 23-16h53l15 16zm97 0 22-23 12 2-10 13h94l7 8z','url(#ff-shroud)')}
    ${fan(92,104,57,true)}${fan(205,104,57,true,true)}${fan(318,104,57,true)}
    ${rect(43,33,317,1.8,'url(#ff-light)',.8)}
    ${[[34,39],[374,39],[34,168],[374,168]].map(([x,y])=>screw(x,y,1.6)).join('')}`);
}

function topPanel(gpu) {
  return `${rect(0,0,410,168,metal,3)}
    ${rect(8,6,394,155,lining,7)}
    ${rect(11,10,388,148,metal,5)}
    ${rect(17,16,376,136,lining,4)}
    ${repeat(18,i=>rect(19,18+i*7.4,372,3.1,edge,1))}
    ${gpu ? rect(30,17,350,2,'url(#ff-light)',1) : ''}
    ${[[6,7],[404,7],[6,161],[404,161]].map(([x,y])=>screw(x,y)).join('')}`;
}

function endPanel() {
  return `${rect(0,0,168,233,metal,3)}${rect(9,10,150,212,'#101319',4)}
    ${rect(13,15,142,181,metal,3)}${rect(13,15,142,181,'url(#ff-grain)',3)}
    ${repeat(16,i=>rect(85,38+i*5.4,58,2.9,'#11151a',1))}
    <text x="142" y="176" text-anchor="end" font-family="sans-serif" font-size="5" letter-spacing=".6" fill="#aeb4ba">XIKII INDUSTRY</text>
    ${rect(13,199,142,20,metal,2)}${round(25,209,6.8,edge)}${round(25,209,4.8,'#a7adb4')}
    ${rect(54,206.5,16,5,lining,1)}${rect(56,207.3,12,1.2,'#7b9aa7')}
    ${rect(78,207,12,4,lining,2)}${round(108,209,2.7,lining)}${round(130,209,2.7,lining)}
    ${rect(4,224,160,9,edge,2)}`;
}

function frame() {
  const outline = 'M0 9l8-9h394l8 9v215l-7 8H7l-7-8z';
  return `${path(outline,edge)}${path('M3 10l7-7h389l8 8v209l-7 8H10l-7-7z',metal)}
    ${rect(4,4,402,222,'url(#ff-grain)',4)}
    ${path('M13 24l8-9h368l8 8v155l-9 8H20l-7-8z',edge)}
    ${path('M17 26l7-8h362l8 7v151l-8 7H24l-7-8z',lining)}
    ${path('M0 196l12 5h386l12-5v17l-13-4H12L0 214z','#11151a')}
    ${path('M8 216l8-5h377l9 5z',edge)}
    ${rect(13,230,46,8,'#191c20',2)}${rect(351,230,46,8,'#191c20',2)}
    ${[[7,13],[403,13],[7,188],[403,188]].map(([x,y])=>screw(x,y)).join('')}`;
}

function gpuBay(installed) {
  return `${rect(24,24,362,153,'#20262b',5)}
    ${rect(33,37,111,126,'url(#ff-fins)',5)}
    ${path('M159 28h35v130h-49v-19l14-18z M224 28h45v72l-17 24v40h-35v-48l7-12z','url(#ff-rotor)')}
    ${repeat(5,i=>path(`M${280+i*5} 27v65l-10 16v55h2v-54l10-16V27z`,'#50585e'))}
    ${rect(31,170,346,4,edge,1)}
    ${installed ? graphicsCard() : ''}`;
}

function board() {
  return component('board', `${rect(207,21,170,170,'#252c30',3)}
    ${repeat(11,i=>`<path d="M${230+i*3} 44v21l16 17v42l-9 10v39" fill="none" stroke="#667267" stroke-width=".7"/>`)}
    ${rect(210,36,28,113,edge,2)}${rect(238,25,71,22,'url(#ff-fins)',2)}
    ${rect(274,70,48,47,edge,2)}${rect(278,74,40,39,'#202127',1)}
    ${repeat(2,i=>rect(343+i*11,39,7,110,'#111418',1))}
    ${rect(222,179,124,5,'#0e1115',1)}
    ${repeat(8,i=>round(245+i*8,52,2.4,'#afb2ab'))}
    ${[[212,27],[371,27],[212,184],[371,184]].map(([x,y])=>screw(x,y)).join('')}`);
}

function powerSupply() {
  return component('psu', `${rect(28,32,136,137,'#0e1318',5)}${rect(31,35,130,131,metal,4)}
    ${fan(96,98,54)}${repeat(13,i=>{
      const x=(i-6)*7.5, h=Math.sqrt(54**2-x**2);
      return rect(96+x-1.35,98-h,2.7,2*h,edge,1.3);
    })}
    ${[[36,41],[155,41],[36,158],[155,158]].map(([x,y])=>screw(x,y)).join('')}
    ${repeat(5,i=>`<path d="M${144+i*2} 166v7q0 5 7 5h24q6 0 6-7v-15" transform="translate(0 ${i*1.6})" stroke="#42484d" stroke-width="1.6" fill="none"/>`)}`);
}

function inside(p) {
  // Opposite broad face. A section through the cooler exposes the socket even
  // on a fully populated build. The floor drive sits below the sliding rail.
  const dimms = repeat(2,i=>placed(340+i*11,38,`${rect(0,0,8,114,'#1a1e20',1)}
    ${rect(.8,4,6.4,104,edge,1)}${rect(2,8,1.5,94,'#b2baba',.6)}`));
  const cooler = `<g clip-path="url(#ff-cooler-section)">${rect(240,36,120,118,'url(#ff-fins)',6)}
    ${repeat(4,i=>rect(246+i*28,148,6,6,'#b39b82',2))}
    ${fan(300,95,55)}${[[245,42],[353,42],[245,148],[353,148]].map(([x,y])=>screw(x,y)).join('')}</g>`;
  const drive = p.floorDrive ? `${rect(39,201,113,22,'#171b20',2)}${rect(42,203,106,17,edge,2)}
    ${rect(55,209,59,4,lining,1)}${screw(141,212)}` :
    `${rect(243,159,80,15,'#303937',1)}${rect(248,160,62,13,edge,1)}
    ${repeat(12,i=>rect(251+i*4.6,162,1,9,'#545c60'))}${screw(319,166)}`;
  return `${rect(17,16,377,177,'#161c22',5)}${rect(19,18,372,172,'url(#ff-grain)',3)}
    ${rect(33,33,124,134,'url(#ff-vents)',4)}
    ${[212,371].map(x=>[27,184].map(y=>round(x,y,3,'#a9926e')).join('')).join('')}
    ${p.gpu ? rect(25,17,343,4,'url(#ff-shroud)',1) : ''}
    ${p.psu ? powerSupply() : ''}${p.board ? board() : ''}
    ${p.cpu ? component('cpu',rect(280,76,37,37,'#5e7664',1)+rect(283,79,31,31,edge,2)) : ''}
    ${p.ram ? component('ram',dimms) : ''}${p.cooler ? component('cooler',cooler) : ''}
    ${p.storage ? component('storage',drive) : ''}`;
}

/**
 * Return standalone SVG for the supplied configurator state. Nonblank part
 * strings select hardware. Views can be mounted side by side or replaced.
 */
export function renderCase({ finish, gpuFinish, view, parts = {} } = {}) {
  const p = {};
  for (const key of Object.keys(partNames)) {
    p[key] = typeof parts?.[key] === 'string' && parts[key].trim().length > 0;
  }
  p.floorDrive = p.storage && /\b(?:HDD|3\.5|2\.5)\b/i.test(parts.storage);
  const service = view === 'interior';
  const silver = finish === 'silver';
  const id = `ff07-${++instance}-`;
  const side = service ? '1.14 -.078 0 1.13 101 108' : '1.14 .078 0 1.13 22 76';
  const top = service ? '1.14 -.078 -.47 -.32 101 108' : '1.14 .078 .47 -.32 22 76';
  const end = service ? '.47 .32 0 1.13 22.04 54.24' : '.47 -.32 0 1.13 489.4 107.98';
  const summary = Object.keys(partNames).filter(key=>p[key]).map(key=>partNames[key]).join(', ');
  const name = `XIKII FF07, ${silver ? 'silver' : 'black'}, ${service ? 'motherboard-side cutaway' : 'GPU-side exterior'}`;
  // Scope paint servers, clipping and hover rules to this particular instance.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 592 402" role="group" aria-labelledby="ff-title ff-desc" id="ff-root">
    <title id="ff-title">${name}</title><desc id="ff-desc">Configured hardware: ${summary || 'empty chassis'}.</desc>
    ${materials(silver,gpuFinish === 'white')}
    <style>#ff-root .ff-component:hover,#ff-root .ff-component:focus-visible{filter:brightness(1.16)}</style>
    <ellipse cx="296" cy="350" rx="282" ry="47" fill="url(#ff-shadow)"/>
    <g transform="matrix(${side})">${rect(0,0,410,230,lining,1)}</g>
    <g transform="matrix(${top})">${topPanel(p.gpu)}</g>
    <g transform="matrix(${end})">${endPanel()}</g>
    <g transform="matrix(${side})">${frame()}${service ? inside(p) : gpuBay(p.gpu)}</g>
  </svg>`.replaceAll('ff-', id);
}
