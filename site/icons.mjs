const shapes={
  // FF07 silhouette: exposed three-fan Astral, chamfered rails and recessed base.
  case:'M4 4.8 20 4.8 22 6.8V18l-2 2H4l-2-2V6.8z M3.7 7.3h16.6v8.8H3.7z M3.5 17.7h17 M5 20v.9m14-.9v.9 M5.2 11.7a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0 M10.2 11.7a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0 M15.2 11.7a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0',
  gpu:'M2 6h19v11H3V6 M6 17v2h9v-2 M19 6V4 M6 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M13 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  cpu:'M6 6h12v12H6z M9 9h6v6H9z M8 3v3m4-3v3m4-3v3M8 18v3m4-3v3m4-3v3M3 8h3m-3 4h3m-3 4h3m12-8h3m-3 4h3m-3 4h3',
  board:'M5 3h14v18H5z M8 6h6v6H8z M16 6v8 M8 15h5m-5 3h8',
  ram:'M2 8h20v8H2z M5 10.5v3m4-3v3m4-3v3m4-3v3 M5 16v2m3-2v2m3-2v2m4-2v2m3-2v2',
  storage:'M2 8h18l2 2v4l-2 2H2z M5 10v4m3-4h5v4H8z M16 10h2v4h-2z',
  cooler:'M3 3h18v18H3z M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M13 10q6-6 4 1l-3 1m-2 2q2 7-3 3l1-4m0-1q-7-2-2-5l4 3',
  psu:'M3 5h18v14H3z M6 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M17 9v3m0 3h1',
  frame:'M5 4h14v16H5z M8 7h8v10H8z M2 8h3m14 8h3'
};
export function partIcon(key){
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[key]+'"/></svg>';
}

