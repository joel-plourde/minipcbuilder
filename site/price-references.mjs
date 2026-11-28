const pangoly='https://pangoly.com/en/build/share/7ace41b8-b2b2-4d8c-8c06-d68ecdb63148';
const september='https://nxpc.nxplace.com/post/rtx-5090-at-196c-splaves-54267-point-port-royal-record-and-the-anatomy-of-an-extreme-gaming-rig-789049153758';
const october='https://nxpc.nxplace.com/post/m5phoak2o7in';
const notes='https://github.com/joel-plourde/minipcbuilder/blob/main/docs/price-references.md';
const board='https://diskprices.ca/';

export const archive={
  'ROG-ASTRAL-RTX5080-O16G-GAMING':[
    ['2026-07',250999,'Retailer unspecified','FF07 build notes',notes]
  ],
  'ROG-ASTRAL-RTX5080-O16G-WHITE':[
    ['2026-03-27',257999,'ASUS','Pangoly build sheet',pangoly]
  ],
  'ROG-ASTRAL-RTX5090-O32G-GAMING':[
    ['2026-07',601999,'Retailer unspecified','FF07 build notes',notes],
    ['2026-09-10',886279,'Amazon.ca','NXplace price check',september],
    ['2026-10-31',950099,'Amazon.ca','NXplace price check',october]
  ],
  'ROG-ASTRAL-RTX5090-O32G-WHITE':[
    ['2026-09-10',939999,'Amazon.ca','NXplace price check',september]
  ],
  '100-100001084WOF':[
    ['2026-03-27',56998,'Amazon.ca','Pangoly build sheet',pangoly],
    ['2026-07',54999,'Newegg.ca','FF07 build notes',notes],
    ['2026-09-05',56999,'Newegg.ca','Canadian deal report · included game','https://www.reddit.com/r/bapcsalescanada/comments/1w86nek/'],
    ['2026-11-20',54998,'Amazon.ca','DealCanuck','https://dealcanuck.ca/deals/36940']
  ],
  'MZ-V9P2T0B/AM':[
    ['2026-11-26',59999,'Amazon.ca','DealCanuck','https://dealcanuck.ca/deals/43'],
    ['2026-11-26',69000,'Amazon.ca','DiskPrices · whole-dollar quote',board]
  ],
  'MZ-VAP2T0B/AM':[
    ['2026-11-26',92500,'Amazon.ca','DiskPrices · whole-dollar quote',board]
  ],
  'F5-6000J3038F16GX2-TZ5NR':[
    ['2026-11-26',80000,'Amazon.ca','DiskPrices · whole-dollar quote',board]
  ],
  'F5-6000J3040G32GX2-TZ5NR':[
    ['2026-11-26',196500,'Amazon.ca','DiskPrices · whole-dollar quote',board]
  ]
};
export function referencesFor(sku){
  return (archive[sku]||[]).map(([date,price_cents,retailer,source,url])=>({
    date,price_cents,retailer,source,url,observed_at:date.length===7?date+'-15T12:00:00Z':date+'T12:00:00Z'
  }));
}
