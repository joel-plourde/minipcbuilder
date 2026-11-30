// Original, consistent hardware outline icons on a 32-unit grid.
const shapes={
 case:'<path d="M5 6h22l3 3v15l-3 3H5l-3-3V9z"/><rect x="4.5" y="9" width="23" height="13" rx="1.4"/><path d="M5 24.5h22M7 27v2m18-2v2"/>'+[9,16,23].map(x=>'<circle cx="'+x+'" cy="15.5" r="2.8"/><path d="M'+x+' 13.5v4m-2-2h4" opacity=".65"/>').join(''),
 gpu:'<rect x="3" y="7" width="25" height="16" rx="2"/><path d="M3 5v20H1m27-16h2v12h-2M8 23v3h12v-3M10 26v-2m7 2v-2"/>'+[8,15.5,23].map(x=>'<circle cx="'+x+'" cy="15" r="3.3"/><path d="M'+x+' 12l1 2-1 1-2-1m2 1 2 1-1 2m-1-3-1 2-2-1" opacity=".8"/>').join(''),
 cpu:'<rect x="6" y="6" width="20" height="20" rx="2.5"/><rect x="10" y="10" width="12" height="12" rx="1.5"/><path d="M13 13h6v6h-6zM9 2v4m7-4v4m7-4v4M9 26v4m7-4v4m7-4v4M2 9h4m-4 7h4m-4 7h4m20-14h4m-4 7h4m-4 7h4"/><circle cx="8.5" cy="8.5" r=".6" fill="currentColor" stroke="none"/>',
 board:'<rect x="4" y="3" width="24" height="26" rx="2"/><rect x="8" y="7" width="11" height="11" rx="1"/><rect x="11" y="10" width="5" height="5" rx=".5"/><path d="M22 7v13m3-13v13M8 22h16M8 25h11M8 5h3m-3 13v2m11-7h3"/><circle cx="6.5" cy="5.5" r=".7" fill="currentColor" stroke="none"/>',
 ram:'<path d="M3 8h26v14H3zM5 8V5h22v3M8 22v3h6v-3m4 0v3h6v-3"/>'+[7,12,17,22].map(x=>'<rect x="'+x+'" y="11" width="3.5" height="7" rx=".6"/>').join('')+'<path d="M5 20h22M6 22v2m20-2v2"/>',
 storage:'<rect x="2.5" y="10" width="27" height="12" rx="1.8"/><path d="M26 10v12M29.5 13h-3.5m3.5 3h-3.5m3.5 3h-3.5"/><rect x="6" y="13" width="7" height="6" rx=".6"/><rect x="16" y="13" width="7" height="6" rx=".6"/><circle cx="4.5" cy="16" r=".7" fill="currentColor" stroke="none"/>',
 cooler:'<rect x="3" y="3" width="26" height="26" rx="4"/><circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="2.5"/>'+[0,72,144,216,288].map(a=>'<path transform="rotate('+a+' 16 16)" d="M16 13.5c-4-4-2-7 1-7 4 1 3 5 1 7.5" />').join('')+'<path d="M6 6h1m18 0h1M6 26h1m18 0h1"/>',
 psu:'<rect x="3" y="5" width="26" height="22" rx="2"/><circle cx="13" cy="16" r="7.5"/><circle cx="13" cy="16" r="4.5"/><path d="M5.5 16h15M13 8.5v15M8 11l10 10m0-10L8 21"/><rect x="23" y="10" width="3.5" height="5" rx=".6"/><path d="M23 19h3.5m-3.5 3h3.5M6 27v2m20-2v2"/>'
};
export function partIcon(key){
 return '<svg width="24" height="24" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[key]||'')+'</svg>';
}
