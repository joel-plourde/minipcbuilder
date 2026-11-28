// Original surface drawings, in millimetres. References:
// https://xikii.com/products/ff07
// https://rog.asus.com/graphics-cards/graphics-cards/rog-astral/rog-astral-rtx5090-o32g-gaming/gallery/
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
  cooler: 'Low-profile CPU cooler', ram: 'Memory', storage: 'Storage', psu: 'Power supply', frame: 'Contact frame',
};

function component(key, art) {
  return `<g class="ff-component" data-part="${key}"><title>${partNames[key]}</title>${art}</g>`;
}

function screw(x, y, r = 2) {
  return placed(x, y, `<circle r="${r}" fill="url(#ff-bolt)"/><path d="M-1 0l.5-.8h1L1 0l-.5.8h-1z" fill="#141719"/>`);
}

function gradient(name, colors, direction = 'x2="1" y2="1"') {
  return `<linearGradient id="ff-${name}" ${direction}>${colors.map(([offset, color]) =>
    `<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient>`;
}

function materials(silver, gpuFinish) {
  const white = gpuFinish === 'white';
  const shroud = white ? ['#faf9f5','#c6cbd0','#f6f7f5','#adb2b7'] : gpuFinish === 'grey'
    ? ['#e0e1df','#a9adaf','#d0d1ce','#81878a'] : ['#252a31','#101318','#2e343b','#0c1014'];
  const collar = gpuFinish === 'black'
    ? [[0,'#14171c'],[.34,'#424951'],[.55,'#242a31'],[.8,'#39404a'],[1,'#191c21']]
    : [[0,'#64666c'],[.18,'#e1dfdc'],[.36,'#66686e'],[.54,'#fcfcf9'],[.77,'#88888a'],[1,'#d0ceca']];
  const frame = silver ? ['#fbfcfa', '#b7bfca', '#dde1e4', '#7d8790'] :
    ['#51565b', '#282d32', '#3e4247', '#161a20'];
  const rim = silver ? ['#88959f', '#fff', '#9ca5af', '#59636c'] :
    ['#393e44', '#9b9da0', '#44494e', '#1e2126'];
  return `<defs>
    ${gradient('metal', frame.map((c, i) => [i / 3, c]))}
    ${gradient('edge', rim.map((c, i) => [i / 3, c]), 'x2=".25" y2="1"')}
    ${gradient('shroud', shroud.map((c, i) => [i / 3, c]))}
    ${gradient('blade', white ? [[0,'#f6f5f1'],[.55,'#d0d1d1'],[1,'#92979d']] :
      [[0,'#121318'],[.33,'#33353a'],[.56,'#56565a'],[.78,'#292a30'],[1,'#0d0e12']])}
    ${gradient('chrome', collar)}
    ${gradient('rotor', [[0,'#646a72'],[.45,'#383f47'],[1,'#191d22']])}
    ${gradient('bolt', [[0,'#dddfe2'],[.48,'#747d86'],[1,'#363c42']])}
    ${gradient('light', [[0,'#6378e8'],[.38,'#9abaff'],[.7,'#987bec'],[1,'#615baf']], 'x2="1" y2="0"')}
    <pattern id="ff-fins" width="3.4" height="4" patternUnits="userSpaceOnUse"><rect width="3.4" height="4" fill="#15191e"/><path d="M.6 0v4" stroke="#626970" stroke-width=".85"/></pattern>
    <pattern id="ff-grain" width="18" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h11m2 2h5" stroke="white" stroke-width=".35" opacity=".09"/></pattern>
    <pattern id="ff-vents" width="7" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect x="1" width="3.7" height="6" fill="#12161b"/><path d="M5 0v6" stroke="#a1a6ab" stroke-width=".55"/></pattern>
    <clipPath id="ff-service-slats"><path d="M27 32h356v137H27z M96 100m-66 0a66 66 0 1 0 132 0a66 66 0 1 0-132 0" clip-rule="evenodd"/></clipPath>
    <clipPath id="ff-cooler-section"><path d="M237 34h127v125H237z M300 95l-66-16v55z" clip-rule="evenodd"/></clipPath>
  </defs>`;
}

function coolerFan(x, y, radius) {
  const vanes = repeat(9, i => `<g transform="rotate(${i * 40})">
    <path d="M-5-12C-18-19-22-31-17-41Q-5-48 9-45C0-34 1-24 9-13Q4-9-5-12Z" fill="url(#ff-rotor)"/>
    <path d="M-16-40Q-7-46 8-45" fill="none" stroke="#d7dadd" stroke-width=".7" opacity=".6"/></g>`);
  return `<g transform="translate(${x} ${y}) scale(${radius / 50})">
    ${round(0,0,50,edge)}${round(0,0,48,'#0c1014')}${round(0,0,45,'url(#ff-fins)')}
    ${vanes}
    <circle r="46" fill="none" stroke="#535961" stroke-width="1.9"/>
    ${round(0,0,13.3,edge)}${round(0,0,12,'url(#ff-rotor)')}
    ${round(0,0,5.5,'#292e34')}
  </g>`;
}

function astralFan(x, y, position, indexedRing = false) {
  const chrome = 'url(#ff-chrome)';
  const vanes = repeat(7, i => `<g transform="rotate(${i * 360 / 7})">
    ${path('M-12-12C-28-17-37-30-34-39A52 52 0 0 1 3-52C-9-41-11-27 7-15Q4-9-12-12Z',blade)}
    <path d="M-34-39C-35-29-28-18-12-12" fill="none" stroke="#99999d" opacity=".34" stroke-width=".65"/></g>`);
  return `<g data-gpu-fan="${position}" transform="translate(${x} ${y})">
    ${round(0,0,indexedRing ? 58 : 55,indexedRing ? chrome : '#64656b')}
    ${round(0,0,54,'#0d0e10')}<circle r="52.5" fill="url(#ff-fins)" opacity=".46"/>
    <g transform="scale(${position === 'center' ? -1 : 1} 1)">${vanes}</g>
    <circle r="51.9" fill="none" stroke="#27272a" stroke-width="1.3"/>
    ${indexedRing ? repeat(24,i=>`<path transform="rotate(${i*15})" d="M0-55.1v-1.6" stroke="#44464a" stroke-width=".95"/>`) : ''}
    ${round(0,0,18,chrome)}${round(0,0,16.2,'#34353a')}${round(0,0,14.9,'url(#ff-rotor)')}
    ${path('M-11-2l4 1c6-5 12-7 19-6L1-3l-5 4 11-4-6 6-6 2-5-5 5 2 4-4-7 3z','#dbdbd9')}
  </g>`;
}

function graphicsCard() {
  const shell = 'M31 44l8-8h331l10 9v127l-9 9H38l-9-8z';
  return component('gpu', `
    ${path(shell,'#080b10')}
    ${path('M30 40l8-7h333l9 8v126l-8 8H38l-8-7z','url(#ff-shroud)')}
    ${rect(34,40,342,129,'url(#ff-fins)',9)}
    ${path('M39 43h190l36 41v47l28 32H39z','url(#ff-shroud)')}
    ${path('M39 43h190l36 41v47l28 32H39z','url(#ff-grain)')}
    ${path('M34 43l8-8h330l7 8v119l-7 11H38l-7-8 5-3 7 5h323l6-7V45h-53l-25 22-10-2-24-25H43l-6 6z','url(#ff-rotor)')}
    ${astralFan(92,104,'bracket')}${astralFan(204,104,'center')}${astralFan(317,104,'tip',true)}
    ${[46,105,173].map((x,i)=>placed(x,38,path(`M0 0h${i === 1 ? 54 : 46}l3 2.5H3z`,'url(#ff-light)'))).join('')}
    <text x="148" y="51" font-family="sans-serif" font-size="3.3" letter-spacing=".7" fill="#313237">ASTRAL</text>
    ${[[34,39],[374,39],[34,168],[374,168]].map(([x,y])=>screw(x,y,1.6)).join('')}`);
}

function topPanel(gpu) {
  return `${rect(0,0,410,168,metal,3)}
    ${rect(8,6,394,155,lining,7)}
    ${rect(11,10,388,148,metal,5)}
    ${rect(17,16,376,136,lining,4)}
    ${rect(23,48,249,58,'url(#ff-rotor)',2)}
    ${gpu ? rect(32,145,345,2,'url(#ff-light)',1) : ''}
    ${repeat(30,i=>rect(19,18+i*4.45,372,1.8,edge,.6))}
    ${[[6,7],[404,7],[6,161],[404,161]].map(([x,y])=>screw(x,y)).join('')}`;
}

function endPanel() {
  return `${rect(0,0,168,233,metal,3)}${rect(9,10,150,212,'#101319',4)}
    ${rect(13,15,142,181,metal,3)}${rect(13,15,142,181,'url(#ff-grain)',3)}
    ${repeat(16,i=>rect(85,38+i*5.4,58,2.9,'#11151a',1))}
    <text x="142" y="176" text-anchor="end" font-family="sans-serif" font-size="5" letter-spacing=".6" fill="#aeb4ba">XIKII INDUSTRY</text>
    ${rect(13,199,142,20,metal,2)}${round(25,209,6.8,edge)}${round(25,209,4.8,'#a7adb4')}
    ${[52,78].map(x=>rect(x,207,11,4,lining,2)+rect(x+2,208.6,7,.7,'#858d92')).join('')}
    ${round(109,209,3.3,edge)}${round(109,209,2.4,lining)}${round(141,209,3.9,'url(#ff-bolt)')}
    ${rect(4,224,160,9,edge,2)}`;
}

function rearPanel(p) {
  // Viewed from the rear, the motherboard shield is left of the GPU bracket.
  const boardIO = `${rect(19,29,49,157,'url(#ff-rotor)',2)}
    ${rect(24,33,38,30,'url(#ff-vents)',2)}
    ${[33,54].map(x=>round(x,72,4.2,'#c8a666')+round(x,72,1.8,lining)).join('')}
    ${repeat(6,i=>{
      const x=24+i%2*22, y=84+Math.floor(i/2)*14;
      return rect(x,y,15,7,'url(#ff-bolt)',1)+rect(x+1,y+1,13,5,lining)+rect(x+2,y+3,11,1.8,i<4?'#a74942':'#777a80');
    })}
    ${[24,46,24].map((x,i)=>rect(x,i===2?141:129,12,4,'url(#ff-chrome)',2)+rect(x+1,i===2?142:130,10,2,lining,1)).join('')}
    ${rect(44,140,17,13,edge,1)}${path('M46 142h13v6h-3v3h-7v-3h-3z',lining)}
    ${path('M24 158h17v4l-3 2H27l-3-2z','url(#ff-bolt)')}${rect(26,159,13,2,lining)}
    ${round(30,176,2.6,edge)}${round(51,176,2.6,edge)}`;
  const gpuIO = `${rect(79,50,70,132,'url(#ff-bolt)',2)}${rect(83,54,62,124,'url(#ff-rotor)',1)}
    ${rect(85,56,19,119,'url(#ff-vents)',1)}
    ${repeat(5,i=>{
      const x=i===4?110:130, y=i===4?133:63+i*28;
      return placed(x,y,`<g transform="rotate(90)">${path(i<3?'M0 0h18v7H3L0 4z':'M0 0h18v4l-3 3H3L0 4z','url(#ff-chrome)')}${rect(2,1.5,14,3.5,lining)}</g>`);
    })}`;
  return `${rect(0,0,168,233,metal)}${rect(11,16,146,178,lining,6)}
    ${p.board ? boardIO : rect(19,29,49,157,'#090c10',2)}
    ${p.gpu ? gpuIO : rect(79,50,70,132,'#090c10',2)}
    ${rect(13,200,142,24,edge,2)}${rect(48,203,99,18,metal,1)}
    ${rect(18,202,26,20,lining,2)}${path('M21 218v-9l4-4h12l4 4v9z','#292d32')}
    ${[25,30,35].map((x,i)=>rect(x,i===1?207:211,1.6,5,'#b3b3b2')).join('')}
    ${[[7,11],[161,11],[7,190],[161,190]].map(([x,y])=>screw(x,y)).join('')}`;
}

function bottomPanel(p) {
  // Recessed storage bay between the longitudinal mounting rails.
  const rail = x=>rect(x,18,12,132,edge,2)+screw(x+6,26)+screw(x+6,142);
  return `${rect(0,0,410,168,metal)}${rect(16,13,378,142,lining,4)}
    ${rect(24,21,362,126,'url(#ff-rotor)',2)}${rail(24)}${rail(373)}
    ${rect(49,29,133,110,'#181b20',2)}${rect(57,37,117,94,metal,2)}
    ${rect(66,44,98,17,lining,2)}${rect(66,68,98,4,edge,1)}
    ${rect(202,26,154,116,'#101419',4)}
    ${p.floorDrive ? component('storage',rect(207,33,145,102,'url(#ff-bolt)',4)+rect(216,43,127,82,edge,8))
      : [35,127].map(y=>rect(208,y,143,5,edge,1)+screw(215,y+2)+screw(341,y+2)).join('')}
    ${[15,352].map(x=>[4,153].map(y=>rect(x,y,43,11,'#121417',3)+rect(x+2,y+2,39,6,'#272a2d',2)).join('')).join('')}`;
}

function frame() {
  const outline = 'M0 9l8-9h394l8 9v215l-7 8H7l-7-8z';
  return `${path(outline,edge)}${path('M3 10l7-7h389l8 8v209l-7 8H10l-7-7z',metal)}
    ${rect(4,4,402,222,'url(#ff-grain)',4)}
    ${path('M13 24l8-9h368l8 8v155l-9 8H20l-7-8z',edge)}
    ${path('M17 26l7-8h362l8 7v151l-8 7H24l-7-8z',lining)}
    ${path('M0 196l12 5h386l12-5v17l-13-4H12L0 214z','#11151a')}
    ${path('M8 216l8-5h377l9 5z',edge)}
    ${rect(13,228,46,5,'#191c20',2)}${rect(351,228,46,5,'#191c20',2)}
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
    ${psuIntake()}
    ${repeat(5,i=>`<path d="M${144+i*2} 166v7q0 5 7 5h24q6 0 6-7v-15" transform="translate(0 ${i*1.6})" stroke="#42484d" stroke-width="1.6" fill="none"/>`)}`);
}

function psuIntake() {
  return `<g data-detail="psu-shroud">${round(96,100,61,edge)}${round(96,100,57,'#0b1116')}
    ${[25,39,52].map(r=>`<circle cx="96" cy="100" r="${r}" stroke="#476677" fill="none" stroke-width="1.4"/>`).join('')}
    ${repeat(15,i=>{
      const dx=(i-7)*7.2, h=Math.sqrt(55**2-dx**2);
      return rect(96+dx-1.7,100-h,3.4,2*h,edge,1.2);
    })}
    ${round(96,100,19,edge)}${round(96,100,16.4,'#23282e')}
    ${rect(41,96,29,6,'#42494e',1)}<text x="44" y="100.5" fill="#dde3e5" font-size="3.8" font-family="sans-serif">XIKII</text>
    </g>`;
}

function servicePanel(p) {
  return `${rect(22,22,367,157,edge,5)}${rect(26,26,359,149,metal,3)}
    ${rect(210,32,171,137,'#12171c',2)}
    ${p.cooler ? `<g opacity=".4">${coolerFan(300,100,52)}</g>` : ''}
    <g data-detail="cpu-vent" clip-path="url(#ff-service-slats)">
      ${repeat(23,i=>rect(28,31+i*6.2,353,3.8,edge,.6))}
    </g>
    ${p.psu ? psuIntake() : round(96,100,61,edge)+round(96,100,57,lining)+rect(65,53,58,94,'url(#ff-vents)',8)}`;
}

function gpuBackplate(psuInstalled) {
  // Section through the central duct. The installed PSU conceals the tip fan.
  return `<g data-detail="gpu-backplate">${rect(33,36,343,132,'url(#ff-shroud)',6)}
    ${path('M155 37h207l10 8v113l-9 6H155l-23-22V64z','url(#ff-rotor)')}
    ${rect(260,67,38,57,lining,4)}${rect(267,76,24,38,'url(#ff-fins)',4)}
    ${psuInstalled ? '' : astralFan(96,100,'backplate',true)}
    </g>`;
}

function inside(p) {
  // Opposite broad face. A section through the cooler exposes the socket even
  // on a fully populated build. The floor drive sits below the sliding rail.
  const dimms = repeat(2,i=>placed(340+i*11,38,`${rect(0,0,8,114,'#1a1e20',1)}
    ${rect(.8,4,6.4,104,edge,1)}${rect(2,8,1.5,94,'#b2baba',.6)}`));
  const cooler = `<g clip-path="url(#ff-cooler-section)">${rect(240,36,120,118,'url(#ff-fins)',6)}
    ${repeat(4,i=>rect(246+i*28,148,6,6,'#b39b82',2))}
    ${coolerFan(300,95,55)}${[[245,42],[353,42],[245,148],[353,148]].map(([x,y])=>screw(x,y)).join('')}</g>`;
  const drive = p.floorDrive ? `${rect(39,201,113,22,'#171b20',2)}${rect(42,203,106,17,edge,2)}
    ${rect(55,209,59,4,lining,1)}${screw(141,212)}` :
    `${rect(243,159,80,15,'#303937',1)}${rect(248,160,62,13,edge,1)}
    ${repeat(12,i=>rect(251+i*4.6,162,1,9,'#545c60'))}${screw(319,166)}`;
  return `${rect(17,16,377,177,'#161c22',5)}${rect(19,18,372,172,'url(#ff-grain)',3)}
    ${rect(33,33,124,134,'url(#ff-vents)',4)}
    ${[212,371].map(x=>[27,184].map(y=>round(x,y,3,'#a9926e')).join('')).join('')}
    ${p.gpu ? component('gpu',gpuBackplate(p.psu)) : ''}
    ${p.psu ? powerSupply() : ''}${p.board ? board() : ''}
    ${p.frame ? component('frame',rect(275,71,47,47,edge,3)+rect(279,75,39,39,lining,1)) : ''}
    ${p.cpu ? component('cpu',rect(280,76,37,37,'#5e7664',1)+rect(283,79,31,31,edge,2)) : ''}
    ${p.ram ? component('ram',dimms) : ''}${p.cooler ? component('cooler',cooler) : ''}
    ${p.storage ? component('storage',drive) : ''}`;
}

// The rectangle centres coincide before rotation. Moving along each rotated
// local normal by half the corresponding dimension closes the six seams.
const planes = {
  gpu:     [410, 233, 'rotateY(0deg) translateZ(84px)'],
  service: [410, 233, 'rotateY(180deg) translateZ(84px)'],
  front:   [168, 233, 'rotateY(90deg) translateZ(205px)'],
  rear:    [168, 233, 'rotateY(-90deg) translateZ(205px)'],
  top:     [410, 168, 'rotateX(90deg) translateZ(116.5px)'],
  bottom:  [410, 168, 'rotateX(-90deg) translateZ(116.5px)'],
};

const sectionParts = [
  // Coordinates in the case, measured from front, lid and GPU side respectively.
  // Bounds describe approximate occupied regions, including the installed cooler.
  ['gpu','Astral GPU','#49647b',26,30,5,357,149,74],
  ['board','Mini-ITX board','#497568',209,22,86,170,170,4],
  ['psu','Loki PSU','#596183',27,36,91,130,125,63],
  ['frame','AM5 frame','#997f5c',274,68,91,50,50,3],
  ['cpu','Processor','#ba9770',278,72,94,42,42,4],
  ['ram','Memory','#83759c',341,36,92,19,119,43],
  ['cooler','CPU cooler','#638294',238,34,99,128,120,64],
  ['storage','M.2 SSD','#658354',242,158,92,80,18,16],
];
function cutaway(parts,angle,silver){
  const plan=angle==='top'||angle==='bottom';
  const reverse=angle==='bottom'||angle==='rear';
  const width=plan?410:168,height=plan?168:233;
  const shapes=sectionParts.filter(([key])=>parts[key]).map(([key,label,color,x,y,z,w,h,d],i)=>{
    const left=plan?x:reverse?168-z-d:z;
    const top=plan?(reverse?168-z-d:z):y;
    const sw=plan?w:d,sh=plan?d:h;
    const depth=plan?(reverse?y+h:-y):(reverse?x+w:-x);
    const block=rect(left,top,sw,sh,color,2);
    const border='<rect x="'+left+'" y="'+top+'" width="'+sw+'" height="'+sh+'" rx="2" fill="none" stroke="#b5c8d6" stroke-width="1"/>';
    const labelMark=Math.min(sw,sh)>17?'<text x="'+(left+sw/2)+'" y="'+(top+sh/2+4)+'" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">'+(i+1)+'</text>':'';
    return {depth,art:component(key,block+border+labelMark),label,key,color,index:i+1};
  });
  const legend=shapes.map(s=>'<span><i style="background:'+s.color+'">'+s.index+'</i>'+s.label+'</span>').join('');
  const silhouette=rect(0,0,width,height,silver?'#b8c1cb':'#444e59',6)+rect(5,5,width-10,height-10,'#161d24',4);
  return '<svg class="elevation" viewBox="-12 -10 '+(width+24)+' '+(height+20)+'" role="img" aria-label="FF07 '+angle+' cutaway">'+silhouette+shapes.sort((a,b)=>a.depth-b.depth).map(s=>s.art).join('')+'</svg><div class="section-legend">'+legend+'</div>';
}
const ink='#101e2e',sky='#9acfff';
function outlined(x,y,w,h,fill,r=4,stroke=ink){
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.4"/>';
}
function flatFan(x,y,r,light=false){
  const vanes=repeat(7,i=>'<path transform="rotate('+i*360/7+')" d="M-4-8Q-19-18-12-29Q-2-34 7-31Q-4-23 4-9Z" fill="'+(light?'#69849b':'#18334d')+'"/>');
  return '<g transform="translate('+x+' '+y+') scale('+r/36+')">'+round(0,0,36,ink)+round(0,0,33,light?'#b9d3e5':'#48759b')+vanes+round(0,0,8,light?'#deedf9':sky)+'</g>';
}
function flatGpu(finish){
  const color={grey:'#8399af',white:'#d9e7f2',black:'#334357'}[finish];
  const edgeColor=finish==='black'?'#72869f':'#c0dcf3';
  return component('gpu','<path d="M39 39h323l20 20v94l-17 19H39l-13-14V54z" fill="'+color+'" stroke="'+ink+'" stroke-width="4"/>'+
    '<path d="M32 65l19-21h60m207 121h42l16-17" fill="none" stroke="'+edgeColor+'" stroke-width="4"/>'+
    [95,205,315].map(x=>flatFan(x,105,47,finish==='white')).join('')+
    '<path d="M145 133l10-11m99-42 10-11" stroke="'+edgeColor+'" stroke-width="3"/>');
}
function flatAssembly(p){
  const part=(key,art)=>p[key]?component(key,art):'';
  return part('gpu',outlined(26,42,350,116,'#354859')+'<path d="M43 55h104l18 16" stroke="#779bb9" fill="none" stroke-width="3"/>')+
    part('board',outlined(205,28,173,151,'#395469')+'<path d="M215 38h35v22l17 16m-51 79h24l23-23m96 27h-20l-9-9" stroke="#7298af" stroke-width="2" fill="none"/>')+
    part('psu',outlined(30,38,133,131,'#526980')+flatFan(96,103,43)+rect(41,152,37,4,sky,2))+
    part('frame',outlined(263,62,55,55,'#89a4be'))+
    part('cpu',outlined(270,69,41,41,'#b3cde3')+rect(280,79,21,21,'#648098',2))+
    part('ram',[338,351].map(x=>outlined(x,40,10,100,'#7eb5e9',2)+rect(x+3,50,3,65,'#305674',1)).join(''))+
    part('cooler','<path d="M232 42h98v93h-96v-15h79V59h-81z" fill="#617e97" stroke="'+ink+'" stroke-width="3"/><path d="M239 48h81m-79 80h79" stroke="'+sky+'" stroke-width="3"/>')+
    part('storage',outlined(242,148,81,18,'#5183af',3)+rect(251,152,23,10,'#20374b',1)+rect(278,152,30,10,'#20374b',1));
}
export function renderElevation({finish,gpuFinish,parts},angle){
  if(!['gpu','service'].includes(angle))return cutaway(parts,angle,finish==='silver');
  const silver=finish==='silver';
  const body=silver?'#b5c9db':'#344457',edge=silver?'#d6e8f6':'#60778e';
  const shell='<path d="M12 5h386l9 10v195l-11 11H14L3 210V16z" fill="'+body+'" stroke="'+edge+'" stroke-width="3"/>'+
    outlined(17,21,375,164,'#1b2938',7,ink)+rect(22,221,50,6,ink,2)+rect(338,221,50,6,ink,2);
  const fascia='<path d="M11 193h386" stroke="'+ink+'" stroke-width="3"/>'+
    '<text x="22" y="210" fill="'+(silver?ink:'#b4ccdf')+'" font-family="system-ui,sans-serif" font-weight="700" font-size="9" letter-spacing="2">XIKII  /  FF07</text>'+
    rect(335,202,20,5,ink,2)+rect(361,202,13,5,ink,2)+round(383,204,2.5,'#75bcff');
  return '<svg class="elevation flat-build" viewBox="-20 -12 450 250" role="img" aria-label="FF07 '+(angle==='gpu'?'Astral side':'motherboard-side cutaway')+'">'+shell+(angle==='service'?flatAssembly(parts):parts.gpu?flatGpu(gpuFinish):'')+fascia+'</svg>';
}
function face(name, surface, defs, prefix) {
  const [w,h,transform] = planes[name];
  const geometry = `position:absolute;left:50%;top:50%;width:${w}px;height:${h}px;margin-left:-${w/2}px;margin-top:-${h/2}px;backface-visibility:hidden;transform:${transform}`;
  // Each plane owns its SVG paint servers, including during side-by-side comparison.
  const art = (defs+surface).replaceAll('id="ff-',`id="${prefix}-${name}-`)
    .replaceAll('url(#ff-',`url(#${prefix}-${name}-`);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="orbit-face" data-face="${name}" aria-hidden="true" focusable="false" viewBox="0 0 ${w} ${h}" style="${geometry}">${art}</svg>`;
}

/** Angles are CSS angle values inherited from the host. Scale is unitless.
 * Local +Z is the GPU side, +X is the front I/O and -Y is the lid.
 */
export function renderCase({ finish, gpuFinish, view, parts = {} } = {}) {
  const p = {};
  for (const key of Object.keys(partNames)) {
    p[key] = typeof parts?.[key] === 'string' && parts[key].trim().length > 0;
  }
  p.floorDrive = p.storage && /\b(?:HDD|3\.5|2\.5)\b/i.test(parts.storage);
  const service = view === 'interior';
  const silver = finish === 'silver';
  const id = `ff07-${++instance}`;
  const defs = materials(silver,gpuFinish);
  const summary = Object.keys(partNames).filter(key=>p[key]).map(key=>partNames[key]).join(', ');
  const name = `XIKII FF07, ${silver ? 'silver' : 'black'}, ${service ? 'service-side cutaway' : 'exterior'}. ${summary || 'Empty chassis'}.`;
  const surfaces = {
    gpu: frame()+gpuBay(p.gpu),
    service: frame()+(service ? inside(p) : servicePanel(p)),
    front: endPanel(), rear: rearPanel(p), top: topPanel(p.gpu), bottom: bottomPanel(p),
  };
  const faces = Object.entries(surfaces).map(([key,art])=>face(key,art,defs,id)).join('');
  return `<div class="orbit-space" role="img" aria-label="${name}">
    <div class="orbit-model" style="position:absolute;left:50%;top:50%;width:410px;height:233px;margin-left:-205px;margin-top:-116.5px;transform-style:preserve-3d;transform:scale3d(var(--orbit-scale,1),var(--orbit-scale,1),var(--orbit-scale,1)) rotateX(var(--pitch,-16deg)) rotateY(var(--yaw,${service ? '156deg' : '-24deg'}))">${faces}</div>
    <style>:where(.orbit-space){position:relative;width:100%;height:clamp(250px,28vw,420px);perspective:1400px}.ff-component:hover{filter:brightness(1.1)}</style>
  </div>`;
}
