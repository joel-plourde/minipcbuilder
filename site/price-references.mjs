const pangoly='https://pangoly.com/en/build/share/7ace41b8-b2b2-4d8c-8c06-d68ecdb63148';
const september='https://nxpc.nxplace.com/post/rtx-5090-at-196c-splaves-54267-point-port-royal-record-and-the-anatomy-of-an-extreme-gaming-rig-789049153758';
const october='https://nxpc.nxplace.com/post/m5phoak2o7in';
const notes='https://github.com/joel-plourde/minipcbuilder/blob/main/docs/price-references.md';
const board='https://diskprices.ca/';
const tracker='https://techtracker.ca/p/cc:267145/asus-rog-astral-geforce-rtx-5080-16gb-gddr7-oc-edition-quad';
const astralSamples=['08-15','08-16','08-17','08-18','08-19','08-20','08-21','08-22','08-23','08-24','08-25','08-26','09-19','09-20','09-21','09-22','09-23','09-24','09-25','09-26','09-27','09-28','09-29']
  .map(day=>['2026-'+day,291999,'Canada Computers','TechTracker daily price',tracker]);

// Latest manual scan date; partial scans do not imply full catalog coverage.
export const lastAgentScan={date:'2026-11-29',coverage:'Partial · 5 additional Canadian white 5090, Loki 1000 W, cooler and 64 GB RAM references; Amazon direct history still sparse'};

export const archive={
  'IS-67-XT':[
    ["2026-02",13158,"Newegg.ca marketplace","Approximate February cached black cooler listing · Torpedo Nova; ships from China; promotion ended March 3; exact day unverified","https://www.newegg.ca/id-cooling-is-67-xt-black/p/3C6-03NB-00003"],
    ["2026-10",8490,"Newegg.ca marketplace","October indexed black IS-67-XT · Glovibe Tech; ships from China; day unknown","https://www.newegg.ca/p/3C6-01SF-002F2"],
    ["2026-10",8990,"Newegg.ca marketplace","October indexed black IS-67-XT · B-IN Electronics; ships from China; day unknown","https://www.newegg.ca/p/13C-011U-00011"],
    ["2026-11",8235,"Newegg.ca marketplace","November indexed Canadian catalog · black IS-67-XT offer; seller and current stock unverified","https://www.newegg.ca/p/pl?N=100&d=am5+mini-itx+motherboards"],
    ["2026-11",9990,"Newegg.ca marketplace","November indexed Canadian catalog · black IS-67-XT, BFKK; current stock unverified","https://www.newegg.ca/p/pl?N=100&d=am5+mini-itx+motherboards"],
    ["2026-11",19478,"Newegg.ca marketplace","November cached black cooler listing · Jinwen Electronics, ships from China; not a direct Newegg offer; stock unverified","https://www.newegg.ca/p/0SS-01Y8-00043"],
  ],
  'ROG-LOKI-1000P-SFX-L-GAMING':[
    ["2026-08",37618,"Walmart.ca marketplace","August cached retail listing · LotsOfParts Canada; UPC 195553722049; exact day and current stock unverified","https://www.walmart.ca/en/ip/ASUS-PS-ROG-LOKI-1000P-SFX-L-GAM-1000W-80-Platinum-ARGB-SFX-L-Retail/5ZUT0WYP2RDS"],
    ["2026-11",36100,"shopRBC","November Canadian SFX-L Platinum 1000W catalog snapshot · stock unverified","https://www.shoprbc.com/ca/shop/categoryProducts.php?category=1463&rx="],
    ["2026-11",33999,"Canada Computers","November cached exact-model Canadian listing; current stock unverified","https://www.canadacomputers.com/en/power-supplies/243486/asus-rog-loki-series-sfx-l-1000w-power-supply-80-platinum-atx-3-0-rog-loki-1000p-sfx-l-gaming.html"],
  ],
  '100-100000719WOF':[
    ["2026-09-26",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-09-29",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-01",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-09",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-12",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-17",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-18",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-19",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-20",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-21",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-23",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-10-24",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-08",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-12",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-14",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-15",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-16",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-17",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-18",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-19",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-20",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-21",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-22",92999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:2W6O7JHEUIKJ/amd-ryzen-9-9950x3d-16-core-32-thread-4-3-ghz-5-7-ghz-max-bo"],
    ["2026-11-23",92998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:267978/amd-ryzen-9-9950x3d-16-core-32thread-4nm-zen-5-cpu"],
    ["2025-12-07",95900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/112/82167/"],
    ["2025-12-15",94900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/112/82167/"],
    ["2025-12-22",89900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/112/82167/"],
    ["2026-01-01",94900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/112/82167/"],
    ["2026-01-05",95900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/112/82167/"],
    ["2026-01-31",95999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/processors/amd/full_history/"],
    ["2026-02-01",95999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/processors/amd/full_history/"],
    ['2026-11-14',92999,'Amazon.ca','PickyPeacock recorded quote · seller and current stock unconfirmed','https://pickypeacock.com/en-ca/cpu/amd-ryzen-9-9950x3d'],
    ['2026-11-29',80499,'Newegg.ca','Agent check · sold and shipped by Newegg','https://www.newegg.ca/amd-ryzen-9-9000-series-ryzen-9-9950x3d-granite-ridge-socket-am5-desktop-cpu-processor/p/N82E16819113884?Item=N82E16819113884&SoldByNewegg=1']
  ],
  'ROG-ASTRAL-RTX5080-O16G-GAMING':[
    ["2026-01-25",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ["2026-01-26",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ["2026-01-27",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ["2026-01-28",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ["2026-01-29",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ["2026-02-02",262999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/80341/"],
    ['2026-07',250999,'Retailer unspecified','FF07 build notes',notes],...astralSamples,
    ['2026-11-27',309999,'Memory Express','Canadian product listing','https://www.memoryexpress.com/Products/MX00132361']
  ],
  'ROG-ASTRAL-RTX5080-O16G-WHITE':[
    ["2025-12-03",269999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2025-12-08",231999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2025-12-12",231999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2025-12-16",269999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-01-13",269999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-01-29",259999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-01-30",259999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-01-31",259999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-02-01",259999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ["2026-02-02",259999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/1695/84620/"],
    ['2026-03-27',257999,'ASUS','Pangoly build sheet',pangoly]
  ],
  'ROG-ASTRAL-RTX5090-O32G-GAMING':[
    ['2026-07',601999,'Retailer unspecified','FF07 build notes',notes],
    ['2026-09-10',886279,'Amazon.ca','NXplace price check',september],
    ['2026-10-31',950099,'Amazon.ca','NXplace price check',october]
  ],
  'ROG-ASTRAL-RTX5090-O32G-WHITE':[
    ["2026-11-03",616000,"ASUS","TheComparator Canada · dated new white OC listing snapshot; whole-dollar precision; current stock unverified","https://thecomparator.tech/en-ca/versus/rtx-4090-vs-rtx-5090/"],
    ["2026-11-28",838000,"ASUS","TheComparator Canada · dated new white OC listing snapshot; whole-dollar precision; current stock unverified","https://thecomparator.tech/en-ca/gpu/rtx-5090/"],
    ["2025-12-04",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2025-12-06",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2025-12-12",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2025-12-15",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2026-01-02",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2026-01-03",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2026-01-05",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ["2026-01-08",479999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/videocards/nvidia/rtx5090/full_history/"],
    ['2026-09-10',939999,'Amazon.ca','NXplace price check',september]
  ],
  'ROG STRIX X870-I GAMING WIFI':[
    ["2026-09",54998,"Memory Express","September indexed exact-model listing · day unknown; stock unverified","https://www.memoryexpress.com/Products/MX00131034"],
    ["2026-09",48499,"PC-Canada","September indexed exact-model listing · day unknown; stock unverified","https://www.pc-canada.com/item/asus-rog-republic-of-gamers-strix-x870-i-gaming-wifi-am5-mini-itx-motherboard/rog-strix-x870-i-gam-wifi"],
    ["2026-11",49699,"PC-Canada","November product-page snapshot · matching UPC 197105740303; current stock unverified","https://www.pc-canada.com/item/asus-rog-republic-of-gamers-strix-x870-i-gaming-wifi-am5-mini-itx-motherboard/rog-strix-x870-i-gam-wifi"],
    ["2026-11",52344,"Newegg.ca marketplace","November Canadian category snapshot · seller and condition not independently confirmed; listing price only","https://www.newegg.ca/p/pl?N=100007624+601454525&page=1"],
    ['2026-11-27',48999,'Memory Express','Canadian product listing','https://www.memoryexpress.com/Products/MX00131034']
  ],
  'ROG-LOKI-1200T-SFX-L-GAMING':[
    ["2026-11",41900,"shopRBC","November Canadian SFX-L Titanium 1200W catalog snapshot · stock unverified","https://www.shoprbc.com/ca/shop/categoryProducts.php?category=1463&rx="],
    ["2026-09-01",44999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/powersupplies/full_history/"],
    ["2026-10-21",44999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/powersupplies/full_history/"],
    ["2026-01-13",44999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/142/80302/"],
    ["2026-02-10",44999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/142/80302/"],
    ["2026-03-08",38999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/142/80302/"],
    ["2026-03-09",38999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/142/80302/"],
    ["2026-04-13",37999,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/full_historydetails/142/80302/"],
    ['2026-11',34999,'Newegg.ca','November listing snapshot','https://www.newegg.ca/p/N82E16817320049']
  ],
  'AM5-frame':[
    ['2026-02-19',1490,'Amazon.ca','Dated Canadian build sheet','https://www.reddit.com/r/buildmeapc/comments/1r98zml/']
  ],
  '100-100001084WOF':[
    ["2026-09-01",61999,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-02",61999,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-03",61999,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-03",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-04",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-05",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-06",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-07",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-08",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-10",56998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-08",58998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-09-09",58998,"Canada Computers","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/cc:264908/amd-ryzen-7-9800x3d-8-core-4nm-am5-104mb-cache-120w-zen-5-cp"],
    ["2026-11-12",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-14",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-15",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-16",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-17",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-18",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-19",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-20",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-21",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-22",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-23",54999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-09-29",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-01",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-09",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-12",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-17",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-18",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-19",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-20",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-21",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-23",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-10-24",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-11-08",61999,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-09-26",83401,"Walmart.ca","TechTracker daily published price · stock and seller unverified","https://techtracker.ca/p/wm:4N9LM2WM1DMQ/amd-ryzen-7-9800x3d-8-core-16-thread-4-7-ghz-5-2-ghz-max-boo"],
    ["2026-06-23",53000,"Amazon.ca","Canadian deal report · seller unverified","https://www.reddit.com/r/bapcsalescanada/comments/1udadp0/cpu_amd_ryzen_7_9800x3d_630100530/"],
    ["2026-06-23",55000,"Newegg.ca","Canadian deal report · exact boxed SKU","https://www.reddit.com/r/bapcsalescanada/comments/1ud3zwj/cpu_amd_ryzen_7_9800x3d_800250550/"],
    ["2026-01-31",63900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/processors/amd/full_history/"],
    ["2026-02-01",63900,"Newegg.ca","NowInStock Canada · historical stock tracker; seller unverified","https://www.nowinstock.net/ca/computers/processors/amd/full_history/"],
    ['2026-03-27',56998,'Amazon.ca','Pangoly build sheet',pangoly],
    ['2026-04-02',56698,'Amazon.ca','Dated Canadian build sheet','https://www.reddit.com/r/buildmeapc/comments/1sah0gb/'],
    ['2026-07',54999,'Newegg.ca','FF07 build notes',notes],
    ['2026-09-05',56999,'Newegg.ca','Canadian deal report · included game','https://www.reddit.com/r/bapcsalescanada/comments/1w86nek/'],
    ['2026-11-20',54998,'Amazon.ca','DealCanuck','https://dealcanuck.ca/deals/36940'],
    ['2026-11-28',52998,'Amazon.ca','BasketPrice Canada · verified 09:35 UTC; seller and stock unconfirmed','https://www.basketprice.com/cpu'],
    ['2026-11-28',52999,'Newegg.ca','Agent check · sold and shipped by Newegg','https://www.newegg.ca/p/N82E16819113877']
  ],
  'MZ-V9P2T0B/AM':[
    ["2026-08-13",62999,"Amazon.ca","PickyPeacock exact 2TB SKU dated quote · seller and stock unverified","https://pickypeacock.com/zh-ca/ssd/samsung-990-pro"],
    ["2026-09-25",61889,"Amazon.ca","PickyPeacock exact 2TB SKU dated quote · seller and stock unverified","https://pickypeacock.com/zh-ca/ssd/samsung-990-pro"],
    ["2026-10-06",46000,"Best Buy Canada","Canadian deal report · exact 2TB non-heatsink SKU","https://www.reddit.com/r/bapcsalescanada/comments/1wz0snv/ssd_samsung_990_pro_2tb_nvme_pcie_internal_solid/"],
    ["2026-10-06",44000,"Amazon.ca","Canadian Prime Day deal report · exact ASIN, seller unverified","https://www.reddit.com/r/bapcsalescanada/comments/1wz0snv/ssd_samsung_990_pro_2tb_nvme_pcie_internal_solid/"],
    ['2026-11-26',59999,'Amazon.ca','DealCanuck','https://dealcanuck.ca/deals/43'],
    ['2026-11-26',69000,'Amazon.ca','DiskPrices · whole-dollar quote',board],
    ['2026-11-28',59997,'Newegg.ca','Agent check · sold and shipped by Newegg','https://www.newegg.ca/samsung-2tb-990-pro-nvme-2-0/p/N82E16820147861?Item=N82E16820147861&SoldByNewegg=1']
  ],
  'MZ-VAP2T0B/AM':[
    ["2026-10-06",48900,"Amazon.ca","Canadian Prime Day deal report · 2TB linked ASIN, seller unverified","https://www.reddit.com/r/bapcsalescanada/comments/1wz0snv/ssd_samsung_990_pro_2tb_nvme_pcie_internal_solid/"],
    ['2026-11-26',92500,'Amazon.ca','DiskPrices · whole-dollar quote',board],
    ['2026-11-28',59997,'Newegg.ca','Agent check · sold and shipped by Newegg','https://www.newegg.ca/samsung-2tb-9100-pro-nvme-2-0/p/N82E16820147903']
  ],
  'F5-6000J3038F16GX2-TZ5NR':[
    ["2026-09-09",81999,"Newegg.ca","PickyPeacock exact-SKU dated quote · seller and stock unverified","https://pickypeacock.com/fr-ca/ram/gskill-trident-z5-neo-rgb-ddr5-6000"],
    ["2026-09-13",81999,"Newegg.ca","PickyPeacock exact-SKU dated quote · seller and stock unverified","https://pickypeacock.com/fr-ca/ram/gskill-trident-z5-neo-rgb-ddr5-6000"],
    ["2026-11-10",82989,"Amazon.ca marketplace","Lowvyn featured-price history · seller may vary; current snapshot identifies Deals2You","https://lowvyn.com/product-detail/30b33a682d57f0e6"],
    ["2026-11-19",76989,"Amazon.ca marketplace","Lowvyn featured-price history · seller may vary; current snapshot identifies Deals2You","https://lowvyn.com/product-detail/30b33a682d57f0e6"],
    ["2026-11-22",79989,"Amazon.ca marketplace","Lowvyn featured-price history · seller may vary; current snapshot identifies Deals2You","https://lowvyn.com/product-detail/30b33a682d57f0e6"],
    ["2026-10-01",109000,"Canada Computers","PC Tech Vault · rounded CAD historical price, exact black SKU","https://pctechvault.com/market-watch/gskill-trident-z5-neo-rgb-32-gb-ddr5-6000-cl30/?history_range=all&market=new-retail&obs_page=2&region=CA"],
    ["2026-10-17",109000,"Canada Computers","PC Tech Vault · rounded CAD historical price, exact black SKU","https://pctechvault.com/market-watch/gskill-trident-z5-neo-rgb-32-gb-ddr5-6000-cl30/?history_range=all&market=new-retail&obs_page=2&region=CA"],
    ['2026-11-26',80000,'Amazon.ca','DiskPrices · whole-dollar quote',board],
    ['2026-11',81999,'Newegg.ca','November cached listing · sold and shipped by Newegg; exact day unavailable','https://www.newegg.ca/p/N82E16820374427']
  ],
  'F5-6000J3040G32GX2-TZ5NR':[
    ["2026-11",179999,"Newegg.ca","November cached exact black kit listing · sold and shipped by Newegg; exact day and current stock unverified","https://www.newegg.ca/g-skill-trident-z5-neo-rgb-series-64gb-ddr5-6000-cas-latency-cl30-desktop-memory-black/p/N82E16820374445?Item=N82E16820374445&SoldByNewegg=1"],
    ["2026-08-27",149990,"Amazon.ca","PickyPeacock exact-SKU dated quote · seller and stock unverified","https://pickypeacock.com/fr-ca/ram/gskill-trident-z5-neo-rgb-ddr5-6000"],
    ["2026-09-13",174999,"Newegg.ca","PickyPeacock exact-SKU dated quote · seller and stock unverified","https://pickypeacock.com/fr-ca/ram/gskill-trident-z5-neo-rgb-ddr5-6000"],
    ['2026-11-26',196500,'Amazon.ca','DiskPrices · whole-dollar quote',board],
    ['2026-11-28',184999,'Newegg.ca','Agent check · sold and shipped by Newegg','https://www.newegg.ca/p/N82E16820374445']
  ]
};
export function referencesFor(sku){
  return (archive[sku]||[]).map(([date,price_cents,retailer,source,url])=>({
    date,price_cents,retailer,source,url,observed_at:date.length===7?date+'-15T12:00:00Z':date+'T12:00:00Z'
  }));
}

export function latestGpuReference(sku){
  if(!/^ROG-ASTRAL-RTX(?:5080-O16G|5090-O32G)-(?:GAMING|WHITE)$/.test(sku))return null;
  return referencesFor(sku).filter(row=>Number.isInteger(row.price_cents)&&row.price_cents>0)
    .sort((a,b)=>b.date.localeCompare(a.date)||a.price_cents-b.price_cents)[0]||null;
}
