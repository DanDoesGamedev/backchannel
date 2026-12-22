var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// ../data/maps/blacksea.json
var blacksea_default = {
  id: "blacksea",
  name: "The Black Sea Question",
  win_centres: 5,
  view: [800, 660],
  expect: { supply_centres: 9, home_centres: { "austria-hungary": 2, russia: 2, turkey: 2 } },
  territories: {
    wbs: { name: "Western Black Sea", type: "sea", fleet: ["glt", "ode", "vrn", "azo", "sbs"], pos: [331, 330] },
    bud: { name: "Budapest", type: "land", supply: true, home: "austria-hungary", army: ["glt", "gal", "mac"], pos: [81, 330] },
    glt: { name: "Galatz", type: "coast", supply: true, home: "austria-hungary", army: ["bud", "ode", "vrn"], fleet: ["wbs", "ode", "vrn"], pos: [204, 330] },
    ode: { name: "Odessa", type: "coast", supply: true, army: ["glt", "sev", "gal"], fleet: ["glt", "sev", "wbs", "azo"], pos: [302, 178] },
    gal: { name: "Galicia", type: "land", army: ["bud", "mos", "ode"], pos: [240, 83] },
    azo: { name: "Sea of Azov", type: "sea", fleet: ["sev", "bat", "ode", "wbs", "sbs"], pos: [435, 276] },
    mos: { name: "Moscow", type: "land", supply: true, home: "russia", army: ["sev", "arm", "gal"], pos: [560, 83] },
    sev: { name: "Sevastopol", type: "coast", supply: true, home: "russia", army: ["mos", "bat", "ode"], fleet: ["azo", "bat", "ode"], pos: [498, 178] },
    bat: { name: "Batum", type: "coast", supply: true, army: ["sev", "sin", "arm"], fleet: ["sev", "sin", "azo", "sbs"], pos: [596, 330] },
    arm: { name: "Armenia", type: "land", army: ["mos", "ank", "bat"], pos: [719, 330] },
    sbs: { name: "Southern Black Sea", type: "sea", fleet: ["sin", "vrn", "bat", "wbs", "azo"], pos: [435, 384] },
    ank: { name: "Ankara", type: "land", supply: true, home: "turkey", army: ["sin", "mac", "arm"], pos: [560, 577] },
    sin: { name: "Sinope", type: "coast", supply: true, home: "turkey", army: ["ank", "vrn", "bat"], fleet: ["sbs", "vrn", "bat"], pos: [498, 482] },
    vrn: { name: "Varna", type: "coast", supply: true, army: ["sin", "glt", "mac"], fleet: ["sin", "glt", "sbs", "wbs"], pos: [302, 482] },
    mac: { name: "Macedonia", type: "land", army: ["ank", "bud", "vrn"], pos: [240, 577] }
  },
  start: { units: [{ power: "austria-hungary", type: "army", at: "bud" }, { power: "austria-hungary", type: "fleet", at: "glt" }, { power: "russia", type: "army", at: "mos" }, { power: "russia", type: "fleet", at: "sev" }, { power: "turkey", type: "army", at: "ank" }, { power: "turkey", type: "fleet", at: "sin" }] }
};

// ../data/maps/classic.json
var classic_default = {
  id: "classic",
  name: "Classic Europe",
  win_centres: 18,
  seats: { france: "strong seat", turkey: "strong seat", britain: "strong seat", italy: "fair seat", "austria-hungary": "hard seat", germany: "hard seat", russia: "hard seat" },
  view: [
    1e3,
    760
  ],
  expect: {
    supply_centres: 34,
    home_centres: {
      britain: 3,
      france: 3,
      germany: 3,
      italy: 3,
      "austria-hungary": 3,
      russia: 4,
      turkey: 3
    }
  },
  territories: {
    adr: {
      name: "Adriatic Sea",
      type: "sea",
      fleet: [
        "alb",
        "apu",
        "ion",
        "tri",
        "ven"
      ],
      pos: [
        575,
        560
      ]
    },
    aeg: {
      name: "Aegean Sea",
      type: "sea",
      fleet: [
        "bul/sc",
        "con",
        "eas",
        "gre",
        "ion",
        "smy"
      ],
      pos: [
        745,
        645
      ]
    },
    bal: {
      name: "Baltic Sea",
      type: "sea",
      fleet: [
        "ber",
        "bot",
        "den",
        "kie",
        "lvn",
        "pru",
        "swe"
      ],
      pos: [
        610,
        260
      ]
    },
    bar: {
      name: "Barents Sea",
      type: "sea",
      fleet: [
        "nwg",
        "nwy",
        "stp/nc"
      ],
      pos: [
        750,
        35
      ]
    },
    bla: {
      name: "Black Sea",
      type: "sea",
      fleet: [
        "ank",
        "arm",
        "bul/ec",
        "con",
        "rum",
        "sev"
      ],
      pos: [
        835,
        465
      ]
    },
    bot: {
      name: "Gulf of Bothnia",
      type: "sea",
      fleet: [
        "bal",
        "fin",
        "lvn",
        "stp/sc",
        "swe"
      ],
      pos: [
        635,
        200
      ]
    },
    eas: {
      name: "Eastern Mediterranean",
      type: "sea",
      fleet: [
        "aeg",
        "ion",
        "smy",
        "syr"
      ],
      pos: [
        850,
        705
      ]
    },
    eng: {
      name: "English Channel",
      type: "sea",
      fleet: [
        "bel",
        "bre",
        "iri",
        "lon",
        "mid",
        "nth",
        "pic",
        "wal"
      ],
      pos: [
        280,
        375
      ]
    },
    gol: {
      name: "Gulf of Lyon",
      type: "sea",
      fleet: [
        "mar",
        "pie",
        "spa/sc",
        "tus",
        "tys",
        "wes"
      ],
      pos: [
        360,
        575
      ]
    },
    hel: {
      name: "Heligoland Bight",
      type: "sea",
      fleet: [
        "den",
        "hol",
        "kie",
        "nth"
      ],
      pos: [
        435,
        270
      ]
    },
    ion: {
      name: "Ionian Sea",
      type: "sea",
      fleet: [
        "adr",
        "aeg",
        "alb",
        "apu",
        "eas",
        "gre",
        "nap",
        "tun",
        "tys"
      ],
      pos: [
        600,
        705
      ]
    },
    iri: {
      name: "Irish Sea",
      type: "sea",
      fleet: [
        "eng",
        "lvp",
        "mid",
        "nao",
        "wal"
      ],
      pos: [
        150,
        275
      ]
    },
    mid: {
      name: "Mid-Atlantic Ocean",
      type: "sea",
      fleet: [
        "bre",
        "eng",
        "gas",
        "iri",
        "naf",
        "nao",
        "por",
        "spa/nc",
        "spa/sc",
        "wes"
      ],
      pos: [
        100,
        470
      ]
    },
    nao: {
      name: "North Atlantic Ocean",
      type: "sea",
      fleet: [
        "cly",
        "iri",
        "lvp",
        "mid",
        "nwg"
      ],
      pos: [
        80,
        160
      ]
    },
    nth: {
      name: "North Sea",
      type: "sea",
      fleet: [
        "bel",
        "den",
        "eng",
        "edi",
        "hel",
        "hol",
        "lon",
        "nwg",
        "nwy",
        "ska",
        "yor"
      ],
      pos: [
        375,
        235
      ]
    },
    nwg: {
      name: "Norwegian Sea",
      type: "sea",
      fleet: [
        "bar",
        "cly",
        "edi",
        "nao",
        "nth",
        "nwy"
      ],
      pos: [
        300,
        90
      ]
    },
    ska: {
      name: "Skagerrak",
      type: "sea",
      fleet: [
        "den",
        "nth",
        "nwy",
        "swe"
      ],
      pos: [
        500,
        200
      ]
    },
    tys: {
      name: "Tyrrhenian Sea",
      type: "sea",
      fleet: [
        "gol",
        "ion",
        "nap",
        "rom",
        "tun",
        "tus",
        "wes"
      ],
      pos: [
        430,
        665
      ]
    },
    wes: {
      name: "Western Mediterranean",
      type: "sea",
      fleet: [
        "gol",
        "mid",
        "naf",
        "spa/sc",
        "tun",
        "tys"
      ],
      pos: [
        300,
        655
      ]
    },
    boh: {
      name: "Bohemia",
      type: "land",
      army: [
        "gal",
        "mun",
        "sil",
        "tyr",
        "vie"
      ],
      pos: [
        535,
        410
      ]
    },
    bud: {
      name: "Budapest",
      type: "land",
      army: [
        "gal",
        "rum",
        "ser",
        "tri",
        "vie"
      ],
      pos: [
        640,
        455
      ],
      supply: true,
      home: "austria-hungary"
    },
    bur: {
      name: "Burgundy",
      type: "land",
      army: [
        "bel",
        "gas",
        "mar",
        "mun",
        "par",
        "pic",
        "ruh"
      ],
      pos: [
        375,
        440
      ]
    },
    gal: {
      name: "Galicia",
      type: "land",
      army: [
        "boh",
        "bud",
        "rum",
        "sil",
        "ukr",
        "vie",
        "war"
      ],
      pos: [
        665,
        385
      ]
    },
    mos: {
      name: "Moscow",
      type: "land",
      army: [
        "lvn",
        "sev",
        "stp",
        "ukr",
        "war"
      ],
      pos: [
        790,
        260
      ],
      supply: true,
      home: "russia"
    },
    mun: {
      name: "Munich",
      type: "land",
      army: [
        "ber",
        "boh",
        "bur",
        "kie",
        "ruh",
        "sil",
        "tyr"
      ],
      pos: [
        480,
        420
      ],
      supply: true,
      home: "germany"
    },
    par: {
      name: "Paris",
      type: "land",
      army: [
        "bre",
        "bur",
        "gas",
        "pic"
      ],
      pos: [
        325,
        425
      ],
      supply: true,
      home: "france"
    },
    ruh: {
      name: "Ruhr",
      type: "land",
      army: [
        "bel",
        "bur",
        "hol",
        "kie",
        "mun"
      ],
      pos: [
        430,
        385
      ]
    },
    ser: {
      name: "Serbia",
      type: "land",
      army: [
        "alb",
        "bud",
        "bul",
        "gre",
        "rum",
        "tri"
      ],
      pos: [
        640,
        525
      ],
      supply: true
    },
    sil: {
      name: "Silesia",
      type: "land",
      army: [
        "ber",
        "boh",
        "gal",
        "mun",
        "pru",
        "war"
      ],
      pos: [
        590,
        365
      ]
    },
    tyr: {
      name: "Tyrolia",
      type: "land",
      army: [
        "boh",
        "mun",
        "pie",
        "tri",
        "ven",
        "vie"
      ],
      pos: [
        480,
        465
      ]
    },
    ukr: {
      name: "Ukraine",
      type: "land",
      army: [
        "gal",
        "mos",
        "rum",
        "sev",
        "war"
      ],
      pos: [
        780,
        350
      ]
    },
    vie: {
      name: "Vienna",
      type: "land",
      army: [
        "boh",
        "bud",
        "gal",
        "tri",
        "tyr"
      ],
      pos: [
        575,
        440
      ],
      supply: true,
      home: "austria-hungary"
    },
    war: {
      name: "Warsaw",
      type: "land",
      army: [
        "gal",
        "lvn",
        "mos",
        "pru",
        "sil",
        "ukr"
      ],
      pos: [
        685,
        335
      ],
      supply: true,
      home: "russia"
    },
    alb: {
      name: "Albania",
      type: "coast",
      army: [
        "gre",
        "ser",
        "tri"
      ],
      fleet: [
        "adr",
        "gre",
        "ion",
        "tri"
      ],
      pos: [
        625,
        590
      ]
    },
    ank: {
      name: "Ankara",
      type: "coast",
      army: [
        "arm",
        "con",
        "smy"
      ],
      fleet: [
        "arm",
        "bla",
        "con"
      ],
      pos: [
        880,
        520
      ],
      supply: true,
      home: "turkey"
    },
    apu: {
      name: "Apulia",
      type: "coast",
      army: [
        "nap",
        "rom",
        "ven"
      ],
      fleet: [
        "adr",
        "ion",
        "nap",
        "ven"
      ],
      pos: [
        545,
        600
      ]
    },
    arm: {
      name: "Armenia",
      type: "coast",
      army: [
        "ank",
        "sev",
        "smy",
        "syr"
      ],
      fleet: [
        "ank",
        "bla",
        "sev"
      ],
      pos: [
        950,
        500
      ]
    },
    bel: {
      name: "Belgium",
      type: "coast",
      army: [
        "bur",
        "hol",
        "pic",
        "ruh"
      ],
      fleet: [
        "eng",
        "hol",
        "nth",
        "pic"
      ],
      pos: [
        385,
        360
      ],
      supply: true
    },
    ber: {
      name: "Berlin",
      type: "coast",
      army: [
        "kie",
        "mun",
        "pru",
        "sil"
      ],
      fleet: [
        "bal",
        "kie",
        "pru"
      ],
      pos: [
        555,
        310
      ],
      supply: true,
      home: "germany"
    },
    bre: {
      name: "Brest",
      type: "coast",
      army: [
        "gas",
        "par",
        "pic"
      ],
      fleet: [
        "eng",
        "gas",
        "mid",
        "pic"
      ],
      pos: [
        235,
        410
      ],
      supply: true,
      home: "france"
    },
    cly: {
      name: "Clyde",
      type: "coast",
      army: [
        "edi",
        "lvp"
      ],
      fleet: [
        "edi",
        "lvp",
        "nao",
        "nwg"
      ],
      pos: [
        215,
        190
      ]
    },
    con: {
      name: "Constantinople",
      type: "coast",
      army: [
        "ank",
        "bul",
        "smy"
      ],
      fleet: [
        "aeg",
        "ank",
        "bla",
        "bul/ec",
        "bul/sc",
        "smy"
      ],
      pos: [
        790,
        560
      ],
      supply: true,
      home: "turkey"
    },
    den: {
      name: "Denmark",
      type: "coast",
      army: [
        "kie",
        "swe"
      ],
      fleet: [
        "bal",
        "hel",
        "kie",
        "nth",
        "ska",
        "swe"
      ],
      pos: [
        490,
        255
      ],
      supply: true
    },
    edi: {
      name: "Edinburgh",
      type: "coast",
      army: [
        "cly",
        "lvp",
        "yor"
      ],
      fleet: [
        "cly",
        "nth",
        "nwg",
        "yor"
      ],
      pos: [
        265,
        205
      ],
      supply: true,
      home: "britain"
    },
    fin: {
      name: "Finland",
      type: "coast",
      army: [
        "nwy",
        "stp",
        "swe"
      ],
      fleet: [
        "bot",
        "stp/sc",
        "swe"
      ],
      pos: [
        650,
        125
      ]
    },
    gas: {
      name: "Gascony",
      type: "coast",
      army: [
        "bre",
        "bur",
        "mar",
        "par",
        "spa"
      ],
      fleet: [
        "bre",
        "mid",
        "spa/nc"
      ],
      pos: [
        270,
        470
      ]
    },
    gre: {
      name: "Greece",
      type: "coast",
      army: [
        "alb",
        "bul",
        "ser"
      ],
      fleet: [
        "aeg",
        "alb",
        "bul/sc",
        "ion"
      ],
      pos: [
        665,
        630
      ],
      supply: true
    },
    hol: {
      name: "Holland",
      type: "coast",
      army: [
        "bel",
        "kie",
        "ruh"
      ],
      fleet: [
        "bel",
        "hel",
        "kie",
        "nth"
      ],
      pos: [
        415,
        320
      ],
      supply: true
    },
    kie: {
      name: "Kiel",
      type: "coast",
      army: [
        "ber",
        "den",
        "hol",
        "mun",
        "ruh"
      ],
      fleet: [
        "bal",
        "ber",
        "den",
        "hel",
        "hol"
      ],
      pos: [
        470,
        305
      ],
      supply: true,
      home: "germany"
    },
    lvp: {
      name: "Liverpool",
      type: "coast",
      army: [
        "cly",
        "edi",
        "wal",
        "yor"
      ],
      fleet: [
        "cly",
        "iri",
        "nao",
        "wal"
      ],
      pos: [
        225,
        250
      ],
      supply: true,
      home: "britain"
    },
    lvn: {
      name: "Livonia",
      type: "coast",
      army: [
        "mos",
        "pru",
        "stp",
        "war"
      ],
      fleet: [
        "bal",
        "bot",
        "pru",
        "stp/sc"
      ],
      pos: [
        710,
        260
      ]
    },
    lon: {
      name: "London",
      type: "coast",
      army: [
        "wal",
        "yor"
      ],
      fleet: [
        "eng",
        "nth",
        "wal",
        "yor"
      ],
      pos: [
        285,
        315
      ],
      supply: true,
      home: "britain"
    },
    mar: {
      name: "Marseilles",
      type: "coast",
      army: [
        "bur",
        "gas",
        "pie",
        "spa"
      ],
      fleet: [
        "gol",
        "pie",
        "spa/sc"
      ],
      pos: [
        355,
        505
      ],
      supply: true,
      home: "france"
    },
    naf: {
      name: "North Africa",
      type: "coast",
      army: [
        "tun"
      ],
      fleet: [
        "mid",
        "tun",
        "wes"
      ],
      pos: [
        230,
        705
      ]
    },
    nap: {
      name: "Naples",
      type: "coast",
      army: [
        "apu",
        "rom"
      ],
      fleet: [
        "apu",
        "ion",
        "rom",
        "tys"
      ],
      pos: [
        520,
        660
      ],
      supply: true,
      home: "italy"
    },
    nwy: {
      name: "Norway",
      type: "coast",
      army: [
        "fin",
        "stp",
        "swe"
      ],
      fleet: [
        "bar",
        "nth",
        "nwg",
        "ska",
        "stp/nc",
        "swe"
      ],
      pos: [
        480,
        115
      ],
      supply: true
    },
    pic: {
      name: "Picardy",
      type: "coast",
      army: [
        "bel",
        "bre",
        "bur",
        "par"
      ],
      fleet: [
        "bel",
        "bre",
        "eng"
      ],
      pos: [
        335,
        385
      ]
    },
    pie: {
      name: "Piedmont",
      type: "coast",
      army: [
        "mar",
        "tus",
        "tyr",
        "ven"
      ],
      fleet: [
        "gol",
        "mar",
        "tus"
      ],
      pos: [
        415,
        515
      ]
    },
    por: {
      name: "Portugal",
      type: "coast",
      army: [
        "spa"
      ],
      fleet: [
        "mid",
        "spa/nc",
        "spa/sc"
      ],
      pos: [
        140,
        545
      ],
      supply: true
    },
    pru: {
      name: "Prussia",
      type: "coast",
      army: [
        "ber",
        "lvn",
        "sil",
        "war"
      ],
      fleet: [
        "bal",
        "ber",
        "lvn"
      ],
      pos: [
        640,
        305
      ]
    },
    rom: {
      name: "Rome",
      type: "coast",
      army: [
        "apu",
        "nap",
        "tus",
        "ven"
      ],
      fleet: [
        "nap",
        "tus",
        "tys"
      ],
      pos: [
        480,
        615
      ],
      supply: true,
      home: "italy"
    },
    rum: {
      name: "Rumania",
      type: "coast",
      army: [
        "bud",
        "bul",
        "gal",
        "ser",
        "sev",
        "ukr"
      ],
      fleet: [
        "bla",
        "bul/ec",
        "sev"
      ],
      pos: [
        745,
        455
      ],
      supply: true
    },
    sev: {
      name: "Sevastopol",
      type: "coast",
      army: [
        "arm",
        "mos",
        "rum",
        "ukr"
      ],
      fleet: [
        "arm",
        "bla",
        "rum"
      ],
      pos: [
        860,
        375
      ],
      supply: true,
      home: "russia"
    },
    smy: {
      name: "Smyrna",
      type: "coast",
      army: [
        "ank",
        "arm",
        "con",
        "syr"
      ],
      fleet: [
        "aeg",
        "con",
        "eas",
        "syr"
      ],
      pos: [
        850,
        590
      ],
      supply: true,
      home: "turkey"
    },
    swe: {
      name: "Sweden",
      type: "coast",
      army: [
        "den",
        "fin",
        "nwy"
      ],
      fleet: [
        "bal",
        "bot",
        "den",
        "fin",
        "nwy",
        "ska"
      ],
      pos: [
        565,
        155
      ],
      supply: true
    },
    syr: {
      name: "Syria",
      type: "coast",
      army: [
        "arm",
        "smy"
      ],
      fleet: [
        "eas",
        "smy"
      ],
      pos: [
        950,
        640
      ]
    },
    tri: {
      name: "Trieste",
      type: "coast",
      army: [
        "alb",
        "bud",
        "ser",
        "tyr",
        "ven",
        "vie"
      ],
      fleet: [
        "adr",
        "alb",
        "ven"
      ],
      pos: [
        560,
        515
      ],
      supply: true,
      home: "austria-hungary"
    },
    tun: {
      name: "Tunis",
      type: "coast",
      army: [
        "naf"
      ],
      fleet: [
        "ion",
        "naf",
        "tys",
        "wes"
      ],
      pos: [
        385,
        715
      ],
      supply: true
    },
    tus: {
      name: "Tuscany",
      type: "coast",
      army: [
        "pie",
        "rom",
        "ven"
      ],
      fleet: [
        "gol",
        "pie",
        "rom",
        "tys"
      ],
      pos: [
        445,
        565
      ]
    },
    ven: {
      name: "Venice",
      type: "coast",
      army: [
        "apu",
        "pie",
        "rom",
        "tri",
        "tus",
        "tyr"
      ],
      fleet: [
        "adr",
        "apu",
        "tri"
      ],
      pos: [
        495,
        510
      ],
      supply: true,
      home: "italy"
    },
    wal: {
      name: "Wales",
      type: "coast",
      army: [
        "lon",
        "lvp",
        "yor"
      ],
      fleet: [
        "eng",
        "iri",
        "lon",
        "lvp"
      ],
      pos: [
        225,
        305
      ]
    },
    yor: {
      name: "Yorkshire",
      type: "coast",
      army: [
        "edi",
        "lon",
        "lvp",
        "wal"
      ],
      fleet: [
        "edi",
        "lon",
        "nth"
      ],
      pos: [
        285,
        258
      ]
    },
    bul: {
      name: "Bulgaria",
      type: "coast",
      split: true,
      army: [
        "con",
        "gre",
        "rum",
        "ser"
      ],
      fleet: {
        ec: [
          "bla",
          "con",
          "rum"
        ],
        sc: [
          "aeg",
          "con",
          "gre"
        ]
      },
      pos: [
        730,
        525
      ],
      supply: true
    },
    spa: {
      name: "Spain",
      type: "coast",
      split: true,
      army: [
        "gas",
        "mar",
        "por"
      ],
      fleet: {
        nc: [
          "gas",
          "mid",
          "por"
        ],
        sc: [
          "gol",
          "mar",
          "mid",
          "por",
          "wes"
        ]
      },
      pos: [
        215,
        550
      ],
      supply: true
    },
    stp: {
      name: "St Petersburg",
      type: "coast",
      split: true,
      army: [
        "fin",
        "lvn",
        "mos",
        "nwy"
      ],
      fleet: {
        nc: [
          "bar",
          "nwy"
        ],
        sc: [
          "bot",
          "fin",
          "lvn"
        ]
      },
      pos: [
        770,
        105
      ],
      supply: true,
      home: "russia"
    }
  },
  start: {
    units: [
      {
        power: "britain",
        type: "fleet",
        at: "lon"
      },
      {
        power: "britain",
        type: "fleet",
        at: "edi"
      },
      {
        power: "britain",
        type: "army",
        at: "lvp"
      },
      {
        power: "france",
        type: "fleet",
        at: "bre"
      },
      {
        power: "france",
        type: "army",
        at: "par"
      },
      {
        power: "france",
        type: "army",
        at: "mar"
      },
      {
        power: "germany",
        type: "fleet",
        at: "kie"
      },
      {
        power: "germany",
        type: "army",
        at: "ber"
      },
      {
        power: "germany",
        type: "army",
        at: "mun"
      },
      {
        power: "italy",
        type: "fleet",
        at: "nap"
      },
      {
        power: "italy",
        type: "army",
        at: "rom"
      },
      {
        power: "italy",
        type: "army",
        at: "ven"
      },
      {
        power: "austria-hungary",
        type: "army",
        at: "vie"
      },
      {
        power: "austria-hungary",
        type: "army",
        at: "bud"
      },
      {
        power: "austria-hungary",
        type: "fleet",
        at: "tri"
      },
      {
        power: "russia",
        type: "army",
        at: "mos"
      },
      {
        power: "russia",
        type: "army",
        at: "war"
      },
      {
        power: "russia",
        type: "fleet",
        at: "sev"
      },
      {
        power: "russia",
        type: "fleet",
        at: "stp",
        coast: "sc"
      },
      {
        power: "turkey",
        type: "fleet",
        at: "ank"
      },
      {
        power: "turkey",
        type: "army",
        at: "con"
      },
      {
        power: "turkey",
        type: "army",
        at: "smy"
      }
    ]
  }
};

// ../data/bots.json
var bots_default = {
  easy: { label: "Easy", blurb: "Acts on whims. Rarely backs itself up.", slip: 0.55, support: 0.15, plans: 1, guesses: 0, wild: 0.4 },
  normal: { label: "Normal", blurb: "Grabs centres and backs its attacks.", slip: 0.18, support: 1, plans: 1, guesses: 0 },
  hard: { label: "Hard", blurb: "Tries many plans against what you might do.", slip: 0.18, support: 1, plans: 14, guesses: 5 },
  weights: { spread: [160, 60, 25, 10, 4, 2], strength: 60, rivals: 10, attack: 2, defend: 0.3, unclaimed: 6, gang: 2 }
};

// ../data/tunables.json
var tunables_default = {
  sound: { master: 0.5, quiet: 0.4 },
  motion: { march_ms: 900 },
  online: { url: "", site: "https://dandoesgamedev.github.io/backchannel.io/", poll_seconds: 20, hours: [1, 12, 24, 48, 72], default_hours: 48, levels: ["easy", "normal"] },
  game: { short_last_year: 1907 },
  banter: { max_exchanges: 8, friend_seasons: 3 },
  map: { border_wobble: 0.09, fit_padding: 90, min_view: 0.16, names_below: 460 }
};

// ../src/engine/map.js
var splitRef = /* @__PURE__ */ __name((ref2) => {
  const [id, coast] = ref2.split("/");
  return { id, coast: coast || null };
}, "splitRef");
var isSea = /* @__PURE__ */ __name((map, id) => map.territories[id]?.type === "sea", "isSea");
var isCoast = /* @__PURE__ */ __name((map, id) => map.territories[id]?.type === "coast", "isCoast");
function fleetRefs(map, id, coast = null) {
  const f = map.territories[id]?.fleet;
  if (!f) return [];
  return Array.isArray(f) ? f : f[coast] ?? [];
}
__name(fleetRefs, "fleetRefs");
function armyNeighbours(map, id) {
  return map.territories[id]?.army ?? [];
}
__name(armyNeighbours, "armyNeighbours");
var fleetNeighbourIds = /* @__PURE__ */ __name((map, id, coast = null) => [...new Set(fleetRefs(map, id, coast).map((r) => splitRef(r).id))], "fleetNeighbourIds");
function canReach(map, unit, to) {
  return unit.type === "army" ? armyNeighbours(map, unit.at).includes(to) : fleetNeighbourIds(map, unit.at, unit.coast).includes(to);
}
__name(canReach, "canReach");
function fleetEntry(map, unit, to, toCoast = null) {
  const hits = fleetRefs(map, unit.at, unit.coast).map(splitRef).filter((r) => r.id === to);
  if (!hits.length) return { ok: false };
  if (toCoast) return hits.some((h) => h.coast === toCoast) ? { ok: true, coast: toCoast } : { ok: false };
  const coasts = [...new Set(hits.map((h) => h.coast))];
  return coasts.length === 1 ? { ok: true, coast: coasts[0] } : { ok: false };
}
__name(fleetEntry, "fleetEntry");
var supplyCentres = /* @__PURE__ */ __name((map) => Object.keys(map.territories).filter((id) => map.territories[id].supply), "supplyCentres");
var homeCentres = /* @__PURE__ */ __name((map, power) => supplyCentres(map).filter((id) => map.territories[id].home === power), "homeCentres");

// ../src/engine/adjudicator.js
var UNRESOLVED = 0;
var GUESSING = 1;
var RESOLVED = 2;
function adjudicate(map, units, rawOrders = []) {
  const orders = normalise(map, units, rawOrders);
  const at = new Map(orders.map((o) => [o.at, o]));
  const moves = orders.filter((o) => o.kind === "move");
  const supports = orders.filter((o) => o.kind === "support");
  const convoys = orders.filter((o) => o.kind === "convoy");
  const state = orders.map(() => UNRESOLVED);
  const result = orders.map(() => false);
  let deps = [];
  const adjacentArmy = /* @__PURE__ */ __name((m) => armyNeighbours(map, m.at).includes(m.to), "adjacentArmy");
  for (const m of moves) m.convoyed = m.unit.type === "army" && (m.via || !adjacentArmy(m));
  function path(m) {
    if (m.noPath) return false;
    if (!m.convoyed) return true;
    const mine = convoys.filter((c) => c.target === m.at && c.to === m.to);
    const seen = /* @__PURE__ */ new Set();
    const walk = /* @__PURE__ */ __name((c) => {
      if (seen.has(c.i)) return false;
      seen.add(c.i);
      if (!resolve2(c)) return false;
      if (fleetNeighbourIds(map, c.at).includes(m.to)) return true;
      return mine.some((n) => n.i !== c.i && fleetNeighbourIds(map, c.at).includes(n.at) && walk(n));
    }, "walk");
    return mine.some((c) => fleetNeighbourIds(map, c.at).includes(m.at) && walk(c));
  }
  __name(path, "path");
  const head2head = /* @__PURE__ */ __name((m) => {
    const d = at.get(m.to);
    return !!d && d.kind === "move" && d.to === m.at && !m.convoyed && !d.convoyed;
  }, "head2head");
  const supportsFor = /* @__PURE__ */ __name((m, exceptPower = null) => supports.filter((s) => s.target === m.at && s.to === m.to && s.power !== exceptPower && resolve2(s)).length, "supportsFor");
  function holdStrength(p) {
    const d = at.get(p);
    if (!d) return 0;
    if (d.kind === "move") return resolve2(d) ? 0 : 1;
    return 1 + supports.filter((s) => s.target === p && !s.to && resolve2(s)).length;
  }
  __name(holdStrength, "holdStrength");
  function attackStrength(m) {
    if (!path(m)) return 0;
    const d = at.get(m.to);
    let stays = false;
    if (d) stays = d.kind === "move" ? head2head(m) ? true : !resolve2(d) : true;
    if (!stays) return 1 + supportsFor(m);
    if (d.power === m.power) return 0;
    return 1 + supportsFor(m, d.power);
  }
  __name(attackStrength, "attackStrength");
  const defendStrength = /* @__PURE__ */ __name((m) => 1 + supportsFor(m), "defendStrength");
  function preventStrength(m) {
    if (!path(m)) return 0;
    if (head2head(m) && resolve2(at.get(m.to))) return 0;
    return 1 + supportsFor(m);
  }
  __name(preventStrength, "preventStrength");
  function adjudicateOrder(o) {
    switch (o.kind) {
      case "hold":
        return true;
      case "convoy":
        return !moves.some((m) => m.to === o.at && resolve2(m));
      case "support": {
        for (const m of moves) {
          if (m.to !== o.at || m.power === o.power) continue;
          if (o.to && m.at === o.to) {
            if (resolve2(m)) return false;
            continue;
          }
          if (path(m)) return false;
        }
        return !moves.some((m) => m.to === o.at && resolve2(m));
      }
      case "move": {
        const a = attackStrength(o);
        let ok2 = head2head(o) ? a > defendStrength(at.get(o.to)) : a > holdStrength(o.to);
        for (const x of moves) if (ok2 && x !== o && x.to === o.to && a <= preventStrength(x)) ok2 = false;
        return ok2;
      }
    }
  }
  __name(adjudicateOrder, "adjudicateOrder");
  function resolve2(o) {
    const i = o.i;
    if (state[i] === RESOLVED) return result[i];
    if (state[i] === GUESSING) {
      if (!deps.includes(i)) deps.push(i);
      return result[i];
    }
    const old = deps.length;
    result[i] = false;
    state[i] = GUESSING;
    const first = adjudicateOrder(o);
    if (deps.length === old) {
      if (state[i] !== RESOLVED) {
        result[i] = first;
        state[i] = RESOLVED;
      }
      return first;
    }
    if (deps[old] !== i) {
      deps.push(i);
      result[i] = first;
      state[i] = UNRESOLVED;
      return first;
    }
    const reset = /* @__PURE__ */ __name(() => {
      for (let k = old; k < deps.length; k++) state[deps[k]] = UNRESOLVED;
    }, "reset");
    reset();
    deps.length = old;
    result[i] = true;
    state[i] = GUESSING;
    const second = adjudicateOrder(o);
    if (first === second) {
      reset();
      deps.length = old;
      result[i] = first;
      state[i] = RESOLVED;
      return first;
    }
    const cycle = deps.slice(old);
    reset();
    deps.length = old;
    backupRule(cycle.length ? cycle : [i]);
    return resolve2(o);
  }
  __name(resolve2, "resolve");
  function backupRule(cycle) {
    const list = cycle.map((k) => orders[k]);
    const paradox = list.filter((o) => o.kind === "convoy");
    if (paradox.length) {
      for (const m of moves) {
        if (m.convoyed && (list.includes(m) || paradox.some((c) => c.target === m.at && c.to === m.to))) {
          state[m.i] = RESOLVED;
          result[m.i] = false;
          m.noPath = true;
        }
      }
    } else {
      for (const m of list) if (m.kind === "move") {
        state[m.i] = RESOLVED;
        result[m.i] = true;
      }
    }
  }
  __name(backupRule, "backupRule");
  orders.forEach(resolve2);
  const ok = new Set(moves.filter((m) => result[m.i]).map((m) => m.i));
  const dislodged = [];
  for (const m of moves) {
    if (!ok.has(m.i)) continue;
    const d = at.get(m.to);
    if (d && !(d.kind === "move" && ok.has(d.i))) {
      dislodged.push({ ...d.unit, by: m.at, byConvoy: m.convoyed });
    }
  }
  const dislodgedAt = new Set(dislodged.map((d) => d.at));
  const standoffs = [];
  const dests = [...new Set(moves.map((m) => m.to))];
  for (const p of dests) {
    const tries = moves.filter((m) => m.to === p && path(m));
    if (tries.length < 2 || tries.some((m) => ok.has(m.i))) continue;
    const d = at.get(p);
    if (!d || d.kind === "move" && ok.has(d.i)) standoffs.push(p);
  }
  const after = [];
  for (const o of orders) {
    if (dislodgedAt.has(o.at) && !(o.kind === "move" && ok.has(o.i))) continue;
    if (o.kind === "move" && ok.has(o.i)) after.push({ ...o.unit, at: o.to, coast: o.toCoast ?? null });
    else after.push({ ...o.unit });
  }
  return {
    orders: orders.map((o) => ({
      unit: o.at,
      power: o.power,
      type: o.kind,
      to: o.to,
      target: o.target,
      via: o.via,
      note: o.note,
      success: o.kind === "hold" ? true : result[o.i]
    })),
    moves: moves.map((m) => ({ from: m.at, to: m.to, success: ok.has(m.i), convoyed: m.convoyed })),
    dislodged,
    standoffs: standoffs.sort(),
    units: after
  };
}
__name(adjudicate, "adjudicate");
function normalise(map, units, raw) {
  const byAt = new Map(units.map((u) => [u.at, u]));
  const given = /* @__PURE__ */ new Map();
  for (const r of raw) if (byAt.has(r.unit) && !given.has(r.unit)) given.set(r.unit, r);
  return units.map((u, i) => {
    const r = given.get(u.at);
    const base = { i, at: u.at, power: u.power, unit: u, kind: "hold" };
    if (!r || r.type === "hold") return base;
    const bad = /* @__PURE__ */ __name((note) => ({ ...base, note }), "bad");
    if (r.type === "move") {
      if (!map.territories[r.to] || r.to === u.at) return bad("no such destination");
      if (u.type === "fleet") {
        const e = fleetEntry(map, u, r.to, r.toCoast ?? null);
        return e.ok ? { ...base, kind: "move", to: r.to, toCoast: e.coast } : bad("fleet cannot go there");
      }
      if (map.territories[r.to].type === "sea") return bad("army cannot enter a sea");
      const adj = armyNeighbours(map, u.at).includes(r.to);
      if (adj && !r.via) return { ...base, kind: "move", to: r.to, via: false };
      if (isCoast(map, u.at) && isCoast(map, r.to)) return { ...base, kind: "move", to: r.to, via: true };
      return bad("army cannot go there");
    }
    if (r.type === "support") {
      const t = byAt.get(r.target);
      if (!t || t === u) return bad("nothing to support");
      if (r.to) {
        if (!canReach(map, u, r.to) || r.to === r.target) return bad("cannot support into there");
        if (!map.territories[r.to] || t.type === "army" && isSea(map, r.to)) return bad("supported unit cannot go there");
      } else if (!canReach(map, u, r.target)) return bad("cannot reach unit to support");
      return { ...base, kind: "support", target: r.target, to: r.to ?? null };
    }
    if (r.type === "convoy") {
      const t = byAt.get(r.target);
      if (u.type !== "fleet" || !isSea(map, u.at)) return bad("only a fleet at sea can convoy");
      if (!t || t.type !== "army" || !isCoast(map, t.at) || !isCoast(map, r.to)) return bad("nothing to convoy");
      return { ...base, kind: "convoy", target: r.target, to: r.to };
    }
    return bad("unknown order type");
  });
}
__name(normalise, "normalise");

// ../src/engine/game.js
function newGame(map, start = map.start) {
  const centres = {};
  for (const id of supplyCentres(map)) if (map.territories[id].home) centres[id] = map.territories[id].home;
  return {
    year: 1901,
    season: "spring",
    phase: "orders",
    units: start.units.map((u) => ({ ...u, coast: u.coast ?? null })),
    centres,
    dislodged: [],
    standoffs: [],
    adjust: {},
    winner: null
  };
}
__name(newGame, "newGame");
var powersOf = /* @__PURE__ */ __name((state) => [.../* @__PURE__ */ new Set([...state.units.map((u) => u.power), ...Object.values(state.centres)])], "powersOf");
var count = /* @__PURE__ */ __name((arr, p) => arr.filter((x) => x.power === p).length, "count");
function advance(map, state, orders = []) {
  if (state.winner || state.draw) throw new Error("game is over");
  if (state.phase === "orders") return afterMovement(map, resolveOrders(map, state, orders));
  if (state.phase === "retreats") return afterMovement(map, resolveRetreats(map, state, orders));
  if (state.phase === "builds") return nextYear(resolveBuilds(map, state, orders));
  throw new Error(`unknown phase ${state.phase}`);
}
__name(advance, "advance");
function resolveOrders(map, state, orders) {
  const r = adjudicate(map, state.units, orders);
  const occupied = new Set(r.units.map((u) => u.at));
  const dislodged = r.dislodged.map((d) => ({ ...d, options: retreatOptions(map, d, occupied, r.standoffs) }));
  return {
    ...state,
    units: r.units,
    standoffs: r.standoffs,
    report: r,
    dislodged: dislodged.filter((d) => d.options.length),
    // no way out: disbanded at once
    lost: dislodged.filter((d) => !d.options.length)
  };
}
__name(resolveOrders, "resolveOrders");
function retreatOptions(map, d, occupied, standoffs) {
  const refs = d.type === "army" ? armyNeighbours(map, d.at) : fleetRefs(map, d.at, d.coast);
  return refs.filter((ref2) => {
    const { id } = splitRef(ref2);
    if (occupied.has(id) || standoffs.includes(id)) return false;
    return d.byConvoy || id !== d.by;
  });
}
__name(retreatOptions, "retreatOptions");
function resolveRetreats(map, state, orders) {
  const want = /* @__PURE__ */ new Map();
  for (const d of state.dislodged) {
    const o = orders.find((x) => x.unit === d.at && x.type === "retreat");
    if (!o || !o.to) continue;
    const opt = d.options.map(splitRef).filter((r) => r.id === o.to && (!o.toCoast || r.coast === o.toCoast));
    const coasts = [...new Set(opt.map((r) => r.coast))];
    if (coasts.length === 1) want.set(d.at, { to: o.to, coast: coasts[0] });
  }
  const dest = [...want.values()].map((w) => w.to);
  const units = [...state.units];
  for (const d of state.dislodged) {
    const w = want.get(d.at);
    if (w && dest.filter((x) => x === w.to).length === 1) units.push({ power: d.power, type: d.type, at: w.to, coast: w.coast });
  }
  return { ...state, units, dislodged: [], standoffs: [] };
}
__name(resolveRetreats, "resolveRetreats");
function afterMovement(map, state) {
  if (state.dislodged.length) return { ...state, phase: "retreats" };
  const s = { ...state, dislodged: [], standoffs: [] };
  if (s.season === "spring") return { ...s, season: "autumn", phase: "orders" };
  return afterAutumn(map, s);
}
__name(afterMovement, "afterMovement");
function afterAutumn(map, state) {
  const centres = { ...state.centres };
  for (const u of state.units) if (map.territories[u.at].supply) centres[u.at] = u.power;
  const s = { ...state, centres };
  const tally = {};
  for (const p of Object.values(centres)) tally[p] = (tally[p] ?? 0) + 1;
  const winner = Object.keys(tally).find((p) => tally[p] >= map.win_centres) ?? null;
  const adjust = {};
  for (const p of powersOf(s)) {
    const d = (tally[p] ?? 0) - count(s.units, p);
    if (d) adjust[p] = d;
  }
  if (winner) return { ...s, winner, adjust, phase: "over" };
  if (s.last_year && s.year >= s.last_year) {
    const top = Math.max(...Object.values(tally)), lead = Object.keys(tally).filter((p) => tally[p] === top);
    return lead.length === 1 ? { ...s, winner: lead[0], adjust, phase: "over" } : { ...s, draw: lead, adjust, phase: "over" };
  }
  if (Object.keys(adjust).length) return { ...s, adjust, phase: "builds" };
  return nextYear(s);
}
__name(afterAutumn, "afterAutumn");
var nextYear = /* @__PURE__ */ __name((s) => ({ ...s, year: s.year + 1, season: "spring", phase: "orders", adjust: {}, dislodged: [], standoffs: [] }), "nextYear");
var buildSites = /* @__PURE__ */ __name((map, state, power) => homeCentres(map, power).filter((id) => state.centres[id] === power && !state.units.some((u) => u.at === id)), "buildSites");
function resolveBuilds(map, state, orders) {
  let units = [...state.units];
  for (const [power, delta] of Object.entries(state.adjust)) {
    const mine = orders.filter((o) => (o.power ?? power) === power);
    if (delta > 0) {
      let left = delta;
      for (const o of mine.filter((x) => x.type === "build")) {
        if (left <= 0) break;
        const t = map.territories[o.at];
        const free = t?.home === power && state.centres[o.at] === power && !units.some((u) => u.at === o.at);
        if (!free) continue;
        if (o.unitType === "fleet" && (t.type === "land" || t.split && !o.coast)) continue;
        if (o.unitType !== "army" && o.unitType !== "fleet") continue;
        units.push({ power, type: o.unitType, at: o.at, coast: o.unitType === "fleet" && t.split ? o.coast : null });
        left--;
      }
    } else {
      let left = -delta;
      for (const o of mine.filter((x) => x.type === "disband")) {
        if (left <= 0) break;
        const i = units.findIndex((u) => u.power === power && u.at === o.at);
        if (i < 0) continue;
        units.splice(i, 1);
        left--;
      }
      while (left-- > 0) units = civilDisorder(map, units, power);
    }
  }
  return { ...state, units };
}
__name(resolveBuilds, "resolveBuilds");
function civilDisorder(map, units, power) {
  const homes = homeCentres(map, power);
  const dist = /* @__PURE__ */ __name((u) => {
    const seen = /* @__PURE__ */ new Set([u.at]);
    let frontier = [u.at], d = 0;
    while (frontier.length) {
      if (frontier.some((p) => homes.includes(p))) return d;
      const next = [];
      for (const p of frontier) {
        const ns = u.type === "army" ? armyNeighbours(map, p) : fleetNeighbourIds(map, p);
        for (const n of ns) if (!seen.has(n)) {
          seen.add(n);
          next.push(n);
        }
      }
      frontier = next;
      d++;
    }
    return Infinity;
  }, "dist");
  const mine = units.filter((u) => u.power === power).map((u) => ({ u, d: dist(u) }));
  mine.sort((a, b) => b.d - a.d || (a.u.type === b.u.type ? 0 : a.u.type === "fleet" ? -1 : 1) || a.u.at.localeCompare(b.u.at));
  return mine.length ? units.filter((u) => u !== mine[0].u) : units;
}
__name(civilDisorder, "civilDisorder");

// ../src/engine/banter.js
var RANK = ["win", "draw", "eliminated", "betray", "dislodge", "gain", "cut", "bounce"];
var pair = /* @__PURE__ */ __name((a, b) => [a, b].sort().join("|"), "pair");
function noteFriends(friends, prev, report, turn) {
  const out = { ...friends }, owner = Object.fromEntries(prev.units.map((u) => [u.at, u.power]));
  for (const o of report.orders) if ((o.type === "support" || o.type === "convoy") && owner[o.target] && owner[o.target] !== o.power) out[pair(o.power, owner[o.target])] = turn;
  return out;
}
__name(noteFriends, "noteFriends");
function events(prev, next, { friends = {}, turn = 0, window = 3 } = {}) {
  const list = [], report = next.report;
  const owner = Object.fromEntries(prev.units.map((u) => [u.at, u.power]));
  const friendly = /* @__PURE__ */ __name((a, b) => {
    const t = friends[pair(a, b)];
    return t != null && turn - t <= window;
  }, "friendly");
  const add = /* @__PURE__ */ __name((type, by, to, place) => {
    if (to && friendly(by, to) && ["dislodge", "gain", "bounce"].includes(type)) type = "betray";
    if (!list.some((e) => e.by === by && (e.type === type || e.to === to && e.place === place))) list.push({ type, by, to: to ?? null, place: place ?? null });
  }, "add");
  if (next.winner) add("win", next.winner);
  if (next.draw) add("draw", next.draw[0]);
  const alive2 = new Set(powersOf(next));
  for (const p of powersOf(prev)) if (!alive2.has(p)) add("eliminated", p);
  if (report && prev.phase === "orders") {
    for (const d of report.dislodged) add("dislodge", owner[d.by], d.power, d.at);
    const gone = new Set(report.dislodged.map((d) => d.at));
    for (const o of report.orders) if (o.type === "support" && !o.success && !gone.has(o.unit)) {
      const who = report.moves.find((m) => m.to === o.unit && owner[m.from] !== o.power);
      if (who) add("cut", o.power, owner[who.from], o.unit);
    }
    for (const m of report.moves) if (!m.success) {
      const by = owner[m.from], rival = owner[m.to] && owner[m.to] !== by ? owner[m.to] : report.moves.filter((x) => x.to === m.to && owner[x.from] !== by).map((x) => owner[x.from])[0];
      if (rival && !list.some((e) => e.type === "bounce" && e.place === m.to)) add("bounce", by, rival, m.to);
    }
  }
  for (const [id, p] of Object.entries(next.centres)) if (prev.centres[id] !== p) add("gain", p, prev.centres[id], id);
  return list.sort((a, b) => RANK.indexOf(a.type) - RANK.indexOf(b.type));
}
__name(events, "events");

// ../src/engine/rng.js
function rng(seed) {
  let a = 0;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) + 1 | 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
__name(rng, "rng");

// ../src/bots/bot.js
var ref = /* @__PURE__ */ __name((id, coast) => coast ? `${id}/${coast}` : id, "ref");
var spots = /* @__PURE__ */ __name((map) => {
  const out = { army: [], fleet: [] };
  for (const [id, t] of Object.entries(map.territories)) {
    if (t.type !== "sea") out.army.push(id);
    if (t.type !== "land") out.fleet.push(...t.split ? Object.keys(t.fleet).map((c) => ref(id, c)) : [id]);
  }
  return out;
}, "spots");
var steps = /* @__PURE__ */ __name((map, type, r) => {
  const { id, coast } = splitRef(r);
  return type === "army" ? armyNeighbours(map, id) : fleetRefs(map, id, coast);
}, "steps");
function pulls(map, state, power, W) {
  const size = {};
  for (const p of Object.values(state.centres)) size[p] = (size[p] ?? 0) + 1;
  const sizes = Object.values(size), mean = sizes.reduce((a, b) => a + b, 0) / Math.max(1, sizes.length);
  const threat = /* @__PURE__ */ __name((id) => Math.max(0, ...state.units.filter((u) => u.power !== power && canReach(map, u, id)).map((u) => size[u.power] ?? 1)), "threat");
  const worth = {};
  for (const id of supplyCentres(map)) {
    const owner = state.centres[id];
    worth[id] = owner === power ? W.defend * threat(id) : owner ? W.attack * (size[owner] ?? 1) * ((size[owner] ?? 1) / mean) ** W.gang : W.unclaimed * mean / 3;
  }
  const value = {};
  for (const type of ["army", "fleet"]) {
    let now = Object.fromEntries(spots(map)[type].map((r) => [r, worth[splitRef(r).id] ?? 0]));
    const total = Object.fromEntries(Object.keys(now).map((r) => [r, 0]));
    for (const w of W.spread) {
      for (const r in now) total[r] += w * now[r];
      const next = {};
      for (const r in now) next[r] = (now[r] + steps(map, type, r).reduce((s, n) => s + (now[n] ?? 0), 0)) / 5;
      now = next;
    }
    value[type] = total;
  }
  return value;
}
__name(pulls, "pulls");
function rivals(map, units, power, id) {
  const n = {};
  for (const u of units) if (u.power !== power && (u.at === id || canReach(map, u, id))) n[u.power] = (n[u.power] ?? 0) + 1;
  return Math.max(0, ...Object.values(n));
}
__name(rivals, "rivals");
function plan(map, state, power, cfg, W, value, rand) {
  const mine = state.units.filter((u) => u.power === power), todo = [...mine];
  for (let i = todo.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [todo[i], todo[j]] = [todo[j], todo[i]];
  }
  const goes = /* @__PURE__ */ new Map();
  const orders = /* @__PURE__ */ new Map(), backing = {}, danger = {};
  const risk = /* @__PURE__ */ __name((id) => danger[id] ??= rivals(map, state.units, power, id), "risk");
  const centre = /* @__PURE__ */ __name((id) => map.territories[id].supply && state.centres[id] !== power, "centre");
  const options = /* @__PURE__ */ __name((u) => {
    const here = ref(u.at, u.coast), list = [{ r: here, id: u.at, stay: true }, ...steps(map, u.type, here).map((r) => ({ r, id: splitRef(r).id }))];
    for (const o of list) {
      const helpers = mine.filter((m) => m !== u && canReach(map, m, o.id)).length;
      o.v = (value[u.type][o.r] ?? 0) + W.strength * helpers - W.rivals * risk(o.id);
      if (state.season === "autumn" && centre(o.id)) o.v *= 1.35;
      if (o.stay && state.season === "spring" && centre(o.id)) o.v *= 0.8;
    }
    return list.sort((a, b) => b.v - a.v);
  }, "options");
  const place = /* @__PURE__ */ __name((u, depth = 0) => {
    if (orders.has(u)) return;
    orders.set(u, null);
    let list = options(u);
    if (rand() < (cfg.wild ?? 0)) list = [list[Math.floor(rand() * list.length)], ...list];
    while (list.length > 1 && rand() < cfg.slip * (list[1].v > 0 && list[0].v > 0 ? Math.min(1, list[1].v / list[0].v) : 0.3)) list = list.slice(1);
    for (const o of list) {
      const taken = goes.get(o.id);
      if (taken && taken !== u) {
        if (!o.stay && canReach(map, u, o.id) && (backing[o.id] ?? 0) < risk(o.id) && rand() < cfg.support) {
          const theirs = orders.get(taken);
          backing[o.id] = (backing[o.id] ?? 0) + 1;
          goes.set(u.at, goes.get(u.at) ?? u);
          orders.set(u, theirs?.type === "move" ? { unit: u.at, type: "support", target: taken.at, to: o.id } : { unit: u.at, type: "support", target: taken.at });
          return;
        }
        continue;
      }
      if (o.stay) {
        goes.set(u.at, u);
        orders.set(u, { unit: u.at, type: "hold" });
        return;
      }
      const blocker = mine.find((m) => m.at === o.id);
      if (blocker && blocker !== u) {
        goes.set(o.id, u);
        if (!orders.has(blocker) && depth < 8) place(blocker, depth + 1);
        const b = orders.get(blocker);
        if (b?.type !== "move" || b.to === u.at) {
          if (goes.get(o.id) === u) goes.set(o.id, blocker);
          continue;
        }
      }
      const { id, coast } = splitRef(o.r);
      goes.set(id, u);
      orders.set(u, { unit: u.at, type: "move", to: id, ...coast ? { toCoast: coast } : {} });
      return;
    }
    goes.set(u.at, u);
    orders.set(u, { unit: u.at, type: "hold" });
  }, "place");
  for (const u of todo) place(u);
  ferry(map, state, power, value, orders, goes, rand, cfg);
  tidy(map, orders, mine);
  return [...orders.values()].filter(Boolean);
}
__name(plan, "plan");
function ferry(map, state, power, value, orders, goes, rand, cfg) {
  if (rand() > cfg.support) return;
  for (const [f] of orders) {
    if (f.type !== "fleet" || !isSea(map, f.at)) continue;
    const shores = fleetNeighbourIds(map, f.at).filter((id) => isCoast(map, id));
    let best = null;
    for (const [a, ao] of orders) {
      if (a.type !== "army" || !shores.includes(a.at) || ao?.type === "support" && ao.to) continue;
      const now = value.army[ao?.type === "move" ? ao.to : a.at] ?? 0;
      for (const to of shores) {
        if (to === a.at || goes.has(to) || armyNeighbours(map, a.at).includes(to) || state.units.some((u) => u.at === to)) continue;
        const gain = (value.army[to] ?? 0) - now * 1.15;
        if (gain > 0 && (!best || gain > best.gain)) best = { a, to, gain };
      }
    }
    if (!best) continue;
    const old = orders.get(best.a), fo = orders.get(f);
    if (old?.type === "move") goes.delete(old.to);
    if (fo?.type === "move") goes.delete(fo.to);
    goes.set(best.to, best.a);
    goes.set(f.at, f);
    orders.set(best.a, { unit: best.a.at, type: "move", to: best.to, via: true });
    orders.set(f, { unit: f.at, type: "convoy", target: best.a.at, to: best.to });
  }
}
__name(ferry, "ferry");
function tidy(map, orders, mine) {
  for (let again = true, n = 0; again && n < 20; n++) {
    again = false;
    const by = new Map([...orders].map(([u, o]) => [u.at, { u, o }]));
    for (const [u, o] of orders) {
      const hold = /* @__PURE__ */ __name(() => {
        orders.set(u, { unit: u.at, type: "hold" });
        again = true;
      }, "hold");
      if (o?.type === "move") {
        const b = by.get(o.to);
        const clash = mine.some((m) => m !== u && orders.get(m)?.type === "move" && orders.get(m).to === o.to && m.at < u.at);
        if (clash) hold();
        else if (b && (b.o?.type !== "move" || b.o.to === u.at)) {
          if (canReach(map, u, o.to) && b.o?.type !== "move") {
            orders.set(u, { unit: u.at, type: "support", target: o.to });
            again = true;
          } else hold();
        }
      } else if (o?.type === "support") {
        const t = by.get(o.target)?.o;
        if (o.to ? !(t?.type === "move" && t.to === o.to) : t?.type === "move") {
          if (t?.type === "move" && canReach(map, u, t.to) && t.to !== u.at) {
            orders.set(u, { unit: u.at, type: "support", target: o.target, to: t.to });
            again = true;
          } else hold();
        }
      } else if (o?.type === "convoy") {
        const t = by.get(o.target)?.o;
        if (!(t?.type === "move" && t.to === o.to)) hold();
      }
      if (again) break;
    }
  }
}
__name(tidy, "tidy");
function score(map, state, r, power, value) {
  let s = 0;
  const autumn = state.season === "autumn";
  const held = new Set(Object.entries(state.centres).filter(([, p]) => p === power).map(([id]) => id));
  for (const u of r.units) {
    const own = u.power === power;
    if (own) s += (value[u.type][ref(u.at, u.coast)] ?? 0) / 400;
    if (!map.territories[u.at].supply) continue;
    if (own && !held.has(u.at)) s += autumn ? 10 : 5;
    if (!own && held.has(u.at)) s -= autumn ? 10 : 5;
  }
  for (const d of r.dislodged) s += d.power === power ? -6 : r.units.some((u) => u.at === d.at && u.power === power) ? 3 : 0;
  return s;
}
__name(score, "score");
function botOrders(map, state, power, level, bots, rand) {
  const cfg = bots[level], W = bots.weights;
  if (state.phase === "retreats") return botRetreats(map, state, power, W);
  if (state.phase === "builds") return botBuilds(map, state, power, W, rand);
  if (!state.units.some((u) => u.power === power)) return [];
  const value = pulls(map, state, power, W);
  if (cfg.plans <= 1) return plan(map, state, power, cfg, W, value, rand);
  const others = [...new Set(state.units.map((u) => u.power))].filter((p) => p !== power);
  const theirValue = Object.fromEntries(others.map((p) => [p, pulls(map, state, p, W)]));
  const guesses = Array.from({ length: cfg.guesses }, () => others.flatMap((p) => plan(map, state, p, bots.normal, W, theirValue[p], rand)));
  let best = null;
  for (let i = 0; i < cfg.plans; i++) {
    const mine = plan(map, state, power, i ? cfg : { ...cfg, slip: 0 }, W, value, rand);
    const s = guesses.reduce((sum, g) => sum + score(map, state, adjudicate(map, state.units, [...mine, ...g]), power, value), 0);
    if (!best || s > best.s) best = { s, mine };
  }
  return best.mine;
}
__name(botOrders, "botOrders");
function botRetreats(map, state, power, W) {
  const value = pulls(map, state, power, W), used = /* @__PURE__ */ new Set();
  return state.dislodged.filter((d) => d.power === power).map((d) => {
    const [to] = d.options.filter((o) => !used.has(splitRef(o).id)).sort((a, b) => (value[d.type][b] ?? 0) - (value[d.type][a] ?? 0));
    if (!to) return { unit: d.at, type: "retreat", to: null };
    const { id, coast } = splitRef(to);
    used.add(id);
    return { unit: d.at, type: "retreat", to: id, ...coast ? { toCoast: coast } : {} };
  });
}
__name(botRetreats, "botRetreats");
function botBuilds(map, state, power, W, rand) {
  const value = pulls(map, state, power, W), delta = state.adjust[power] ?? 0;
  const mine = state.units.filter((u) => u.power === power);
  if (delta < 0) return mine.sort((a, b) => value[a.type][ref(a.at, a.coast)] - value[b.type][ref(b.at, b.coast)]).slice(0, -delta).map((u) => ({ type: "disband", power, at: u.at }));
  const land = Object.values(map.territories).filter((t) => t.type !== "sea").length, sea = Object.keys(map.territories).length - land;
  let fleets = mine.filter((u) => u.type === "fleet").length, total = mine.length;
  const out = [], sites = buildSites(map, state, power);
  while (out.length < delta && sites.length) {
    let best = null;
    for (const at of sites) {
      const t = map.territories[at], kinds = [{ type: "army", r: at }];
      if (t.type === "coast") kinds.push(...t.split ? Object.keys(t.fleet).map((c) => ({ type: "fleet", r: ref(at, c), coast: c })) : [{ type: "fleet", r: at }]);
      for (const k of kinds) {
        const island = k.type === "army" && !homeHasRoad(map, at) ? 0.35 : 1;
        const glut = k.type === "fleet" ? Math.max(0.4, 1.25 - fleets / Math.max(1, total)) : Math.max(0.5, 1.05 - (total - fleets) / Math.max(1, total) * 0.35);
        const v = value[k.type][k.r] * island * glut * (0.9 + rand() * 0.2) * (k.type === "fleet" && sea < land / 4 ? 0.6 : 1);
        if (!best || v > best.v) best = { ...k, at, v };
      }
    }
    out.push({ type: "build", power, at: best.at, unitType: best.type, ...best.coast ? { coast: best.coast } : {} });
    sites.splice(sites.indexOf(best.at), 1);
    total++;
    if (best.type === "fleet") fleets++;
  }
  return out;
}
__name(botBuilds, "botBuilds");
var roads = /* @__PURE__ */ new WeakMap();
function homeHasRoad(map, at) {
  const memo = roads.get(map) ?? roads.set(map, {}).get(map);
  if (at in memo) return memo[at];
  const seen = /* @__PURE__ */ new Set([at]), queue = [at], home = map.territories[at].home;
  while (queue.length) for (const n of armyNeighbours(map, queue.shift())) if (!seen.has(n)) {
    seen.add(n);
    queue.push(n);
  }
  return memo[at] = [...seen].some((id) => map.territories[id].supply && map.territories[id].home !== home);
}
__name(homeHasRoad, "homeHasRoad");

// ../src/season.js
var isOver = /* @__PURE__ */ __name((s) => !!(s.winner || s.draw), "isOver");
function pendingFor(state) {
  if (state.phase === "orders") return [...new Set(state.units.map((u) => u.power))];
  if (state.phase === "retreats") return [...new Set(state.dislodged.map((d) => d.power))];
  if (state.phase === "builds") return Object.keys(state.adjust);
  return [];
}
__name(pendingFor, "pendingFor");
var clean = /* @__PURE__ */ __name(({ report, lost, ...s }) => s, "clean");
function playSeason(g, orders, { bots, friendSeasons, others = null }) {
  const isHuman = /* @__PURE__ */ __name((p) => (g.seats?.[p] ?? "human") === "human", "isHuman");
  let { state, friends, turn = 0 } = g, report = null;
  const steps2 = [], talk = [];
  do {
    const prev = state, rand = rng(`${g.seed}-${prev.year}-${prev.season}-${prev.phase}`);
    const theirs = others ?? pendingFor(prev).filter((p) => !isHuman(p)).flatMap((p) => botOrders(g.map, prev, p, g.seats[p], bots, rand));
    const next = advance(g.map, prev, [...steps2.length ? [] : orders, ...theirs]);
    if (prev.phase === "orders") {
      turn++;
      report = next.report;
    }
    talk.push(...events(prev, next, { friends, turn, window: friendSeasons }));
    if (prev.phase === "orders") friends = noteFriends(friends, prev, report, turn);
    steps2.push({ prev, next });
    state = clean(next);
  } while (!others && !isOver(state) && state.phase !== "orders" && !pendingFor(state).some(isHuman));
  return { state, friends, turn, report, steps: steps2, talk };
}
__name(playSeason, "playSeason");

// match.js
var HOUR = 36e5;
var DAY = 24 * HOUR;
var RULES = {
  hours: [1, 12, 24, 48, 72],
  levels: ["easy", "normal"],
  letter_chars: 2e3,
  letters_per_stage: 60,
  letters_total: 4e3,
  remind_share: 0.25,
  // remind people when a quarter of the time is left
  sleep_after: 3,
  // deadlines in a row that nobody met: stop the clock until somebody comes back
  forget_after: 60 * DAY
};
var Refused = class extends Error {
  static {
    __name(this, "Refused");
  }
  constructor(status, message2) {
    super(message2);
    this.status = status;
  }
};
var refuse = /* @__PURE__ */ __name((status, message2) => {
  throw new Refused(status, message2);
}, "refuse");
var WEBHOOK = /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/;
var mapPowers = /* @__PURE__ */ __name((map) => [.../* @__PURE__ */ new Set([...map.start.units.map((u) => u.power), ...Object.values(map.territories).map((t) => t.home).filter(Boolean)])], "mapPowers");
function createMatch(map, { seats = {}, hours, last_year = null, webhook = "" }, { seed, now }) {
  const powers = mapPowers(map);
  if (Object.keys(seats).length !== powers.length || !powers.every((p) => ["human", ...RULES.levels].includes(seats[p]))) refuse(400, "Every power needs a person or a computer.");
  if (!powers.some((p) => seats[p] === "human")) refuse(400, "Somebody has to play.");
  if (!RULES.hours.includes(hours)) refuse(400, "Pick one of the listed deadlines.");
  if (last_year !== null && !(Number.isInteger(last_year) && last_year >= 1901 && last_year <= 1950)) refuse(400, "That last year makes no sense.");
  if (webhook && !WEBHOOK.test(webhook)) refuse(400, "That is not a Discord webhook address.");
  return {
    v: 1,
    map: map.id,
    seats: Object.fromEntries(powers.map((p) => [p, seats[p]])),
    hours,
    webhook,
    seed,
    state: { ...newGame(map), ...last_year ? { last_year } : {} },
    friends: void 0,
    turn: 0,
    stage: 1,
    rev: 1,
    last: null,
    collected: {},
    joined: [],
    votes: [],
    deadline: null,
    reminded: false,
    idle: 0,
    asleep: false,
    touched: now,
    letters: 0,
    sent: {},
    sentNow: {},
    read: {}
  };
}
__name(createMatch, "createMatch");
var humans = /* @__PURE__ */ __name((m) => Object.keys(m.seats).filter((p) => m.seats[p] === "human"), "humans");
var alive = /* @__PURE__ */ __name((m) => {
  const on = powersOf(m.state);
  return humans(m).filter((p) => on.includes(p));
}, "alive");
var pending = /* @__PURE__ */ __name((m) => pendingFor(m.state).filter((p) => m.seats[p] === "human"), "pending");
var waitingOn = /* @__PURE__ */ __name((m) => pending(m).filter((p) => !m.collected[p]), "waitingOn");
var touch = /* @__PURE__ */ __name((m, now) => {
  m.rev++;
  m.touched = now;
}, "touch");
function wind(m, now) {
  if (isOver(m.state) || m.asleep || humans(m).some((p) => !m.joined.includes(p))) {
    m.deadline = null;
    return;
  }
  m.deadline = now + m.hours * HOUR;
  m.reminded = false;
}
__name(wind, "wind");
function join(m, power, now) {
  if (m.joined.includes(power)) return false;
  m.joined.push(power);
  touch(m, now);
  if (m.deadline === null) wind(m, now);
  return true;
}
__name(join, "join");
var text = /* @__PURE__ */ __name((v, max = 8) => typeof v === "string" && v.length <= max ? v : null, "text");
function tidy2(m, power, orders) {
  if (!Array.isArray(orders) || orders.length > 40) refuse(400, "Those are not orders.");
  const s = m.state, own = s.phase === "retreats" ? s.dislodged : s.units, mine = /* @__PURE__ */ __name((id) => own.some((u) => u.power === power && u.at === id), "mine");
  const kinds = { orders: ["hold", "move", "support", "convoy"], retreats: ["retreat"], builds: ["build", "disband"] }[s.phase], seen = /* @__PURE__ */ new Set();
  return orders.flatMap((o) => {
    if (!o || !kinds.includes(o.type)) return [];
    const where = text(s.phase === "builds" ? o.at : o.unit);
    if (!where || seen.has(where) || o.type !== "build" && !mine(where)) return [];
    seen.add(where);
    if (o.type === "build") return [{ type: "build", power, at: where, unitType: text(o.unitType), ...text(o.coast) ? { coast: o.coast } : {} }];
    if (o.type === "disband") return [{ type: "disband", power, at: where }];
    const out = { unit: where, type: o.type };
    for (const k of ["to", "target", "toCoast"]) if (text(o[k])) out[k] = o[k];
    if (o.via === true) out.via = true;
    return [out];
  });
}
__name(tidy2, "tidy");
function submit(m, map, power, { stage, orders }, now, bots, friendSeasons) {
  if (isOver(m.state)) refuse(409, "The war is over.");
  if (stage !== m.stage) refuse(409, "Too late: that season has already been opened.");
  if (!pending(m).includes(power)) refuse(409, "You have nothing to decide right now.");
  m.collected[power] = tidy2(m, power, orders);
  m.idle = 0;
  touch(m, now);
  if (m.asleep) {
    m.asleep = false;
    wind(m, now);
  }
  if (waitingOn(m).length) return false;
  resolve(m, map, now, bots, friendSeasons);
  return true;
}
__name(submit, "submit");
function resolve(m, map, now, bots, friendSeasons) {
  const r = playSeason({ map, state: m.state, seats: m.seats, seed: m.seed, friends: m.friends, turn: m.turn }, Object.values(m.collected).flat(), { bots, friendSeasons });
  const season = `${m.state.season} ${m.state.year}`;
  Object.assign(m, { state: r.state, friends: r.friends, turn: r.turn, collected: {}, votes: [], sentNow: {} });
  m.last = { season, report: r.report, steps: r.steps.map(({ prev, next: { report, ...next } }) => ({ prev, next })), talk: r.talk };
  m.stage++;
  touch(m, now);
  if (!isOver(m.state) && !alive(m).length) m.state = { ...m.state, phase: "over", draw: powersOf(m.state) };
  wind(m, now);
}
__name(resolve, "resolve");
function tick(m, map, now, bots, friendSeasons) {
  if (m.deadline === null) return now >= m.touched + RULES.forget_after ? "forget" : null;
  if (now >= m.deadline) {
    m.idle = Object.keys(m.collected).length ? 0 : m.idle + 1;
    m.asleep = m.idle >= RULES.sleep_after;
    resolve(m, map, now, bots, friendSeasons);
    return "resolved";
  }
  if (!m.reminded && now >= remindAt(m)) {
    m.reminded = true;
    return waitingOn(m).length ? "reminder" : null;
  }
  return null;
}
__name(tick, "tick");
var remindAt = /* @__PURE__ */ __name((m) => m.deadline - m.hours * HOUR * RULES.remind_share, "remindAt");
var nextAlarm = /* @__PURE__ */ __name((m) => m.deadline === null ? m.touched + RULES.forget_after : m.reminded ? m.deadline : remindAt(m), "nextAlarm");
function write(m, from, { to, body }, now) {
  if (to === from || !m.seats[to]) refuse(400, "Nobody by that name.");
  if (m.seats[to] !== "human") refuse(400, "That ministry is a computer. It does not read letters.");
  const words = typeof body === "string" ? body.trim() : "";
  if (!words) refuse(400, "The letter is empty.");
  if (words.length > RULES.letter_chars) refuse(400, `Letters stop at ${RULES.letter_chars} characters.`);
  if ((m.sentNow[from] ?? 0) >= RULES.letters_per_stage || m.letters >= RULES.letters_total) refuse(429, "The post office has asked you to stop. Try again next season.");
  m.letters++;
  m.sentNow[from] = (m.sentNow[from] ?? 0) + 1;
  const turn = m.turn + 1;
  m.sent[turn] = (m.sent[turn] ?? 0) + 1;
  touch(m, now);
  return { n: m.letters, from, to, body: words, when: `${m.state.season} ${m.state.year}`, at: now };
}
__name(write, "write");
var mayRead = /* @__PURE__ */ __name((letter, power) => letter.from === power || letter.to === power, "mayRead");
function markRead(m, power, { from, upto }) {
  if (!m.seats[from] || !Number.isInteger(upto)) refuse(400, "Nothing to mark.");
  const mine = m.read[power] ??= {};
  if (upto <= (mine[from] ?? 0)) return false;
  mine[from] = Math.min(upto, m.letters);
  m.rev++;
  return true;
}
__name(markRead, "markRead");
function vote(m, power, yes, now) {
  if (isOver(m.state)) refuse(409, "The war is over.");
  if (!alive(m).includes(power)) refuse(409, "Your ministry has closed.");
  m.votes = m.votes.filter((p) => p !== power).concat(yes ? [power] : []);
  touch(m, now);
  if (!alive(m).every((p) => m.votes.includes(p))) return false;
  m.state = { ...m.state, phase: "over", draw: powersOf(m.state) };
  m.stage++;
  m.last = null;
  m.collected = {};
  m.deadline = null;
  return true;
}
__name(vote, "vote");
function view(m, power, letters) {
  const own = letters.filter((l) => mayRead(l, power)), read = m.read[power] ?? {}, unread = {};
  for (const l of own) if (l.to === power && l.n > (read[l.from] ?? 0)) unread[l.from] = (unread[l.from] ?? 0) + 1;
  return {
    map: m.map,
    me: power,
    seats: m.seats,
    joined: m.joined,
    state: m.state,
    stage: m.stage,
    rev: m.rev,
    last: m.last,
    hours: m.hours,
    deadline: m.deadline,
    asleep: m.asleep,
    pending: pending(m),
    sealed: Object.keys(m.collected),
    mine: m.collected[power] ?? null,
    votes: m.votes,
    letters: own,
    unread,
    ...isOver(m.state) ? { sent: m.sent } : {}
  };
}
__name(view, "view");

// ../data/powers.json
var powers_default = [
  {
    id: "britain",
    power: "Britain",
    name: "Brexited Isles",
    leader_title: "The Minister",
    colour: "#8b2e3c",
    commander: "apologising-admiral",
    in_text: "the Brexited Isles"
  },
  {
    id: "germany",
    power: "Germany",
    name: "Underprussia",
    leader_title: "The Bureaucrat",
    colour: "#5b6770",
    commander: "colonel-verspaetung",
    in_text: "Underprussia"
  },
  {
    id: "france",
    power: "France",
    name: "Gall",
    leader_title: "The Grumbler",
    colour: "#2f6fb0",
    commander: "general-grognon",
    in_text: "Gall"
  },
  {
    id: "italy",
    power: "Italy",
    name: "Roaming Empire",
    leader_title: "The Elector",
    colour: "#3f8f5a",
    commander: "il-commendatore",
    in_text: "the Roaming Empire"
  },
  {
    id: "austria-hungary",
    power: "Austria-Hungary",
    name: "Habsbourgeois",
    leader_title: "The Aristocrat",
    colour: "#c9a227",
    commander: "duel-monarchs",
    in_text: "the Habsbourgeois"
  },
  {
    id: "russia",
    power: "Russia",
    name: "The Everwinter",
    leader_title: "The Pessimist",
    colour: "#7b5ea7",
    commander: "fatalist-marshal",
    in_text: "the Everwinter"
  },
  {
    id: "turkey",
    power: "Turkey",
    name: "Sublime Port Authority",
    leader_title: "The Vizier",
    colour: "#d9822b",
    commander: "backwards-hodja",
    in_text: "the Sublime Port Authority"
  }
];

// notify.js
var name = /* @__PURE__ */ __name((id) => powers_default.find((p) => p.id === id)?.name ?? id, "name");
var names = /* @__PURE__ */ __name((ids) => ids.map(name).join(", "), "names");
var cap = /* @__PURE__ */ __name((s) => s[0].toUpperCase() + s.slice(1), "cap");
function message(kind, m, map) {
  const by = m.deadline && `Next deadline: <t:${Math.floor(m.deadline / 1e3)}:F> (<t:${Math.floor(m.deadline / 1e3)}:R>).`;
  const site = `<${tunables_default.online.site}>`;
  if (kind === "created") return `**War has been declared, regrettably.** ${map.name}, ${m.hours} hours a season. The clock starts once every ministry has opened its private link.`;
  if (kind === "reminder") return `**The envelopes are still open.** Waiting on: ${names(waitingOn(m))}. ${by}`;
  if (isOver(m.state)) return `**The war is over.** ${m.state.winner ? `${name(m.state.winner)} wins.` : `A draw between ${names(m.state.draw)}.`} ${m.letters} letters were sent, some of them sincere. ${site}`;
  const n = {};
  for (const p of Object.values(m.state.centres)) n[p] = (n[p] ?? 0) + 1;
  const table = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([p, c]) => `${name(p)} ${c}`).join(", ");
  const next = { orders: `${cap(m.state.season)} ${m.state.year} begins.`, retreats: `Retreats needed from ${names(waitingOn(m))}.`, builds: `Builds and disbands needed from ${names(waitingOn(m))}.` }[m.state.phase];
  return `**Orders opened for ${m.last.season}.** Letters sent that season: ${m.sent[m.turn] ?? 0}. ${next}
Supply centres: ${table}.
${m.asleep ? "Nobody has sealed anything for three deadlines, so the clock has stopped until somebody does." : by ?? ""} Open your private link, or ${site}`;
}
__name(message, "message");
async function announce(kind, m, map, env) {
  if (!m.webhook) return;
  try {
    const r = await (env.DISCORD_FETCH ?? fetch)(m.webhook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "Backchannel", content: message(kind, m, map), allowed_mentions: { parse: [] } }) });
    if (!r.ok) console.warn("discord said", r.status);
  } catch (e) {
    console.warn("discord unreachable", e.message);
  }
}
__name(announce, "announce");

// worker.js
var MAPS = { blacksea: blacksea_default, classic: classic_default };
var FRIENDS = tunables_default.banter.friend_seasons;
var CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, POST", "access-control-max-age": "86400" };
var reply = /* @__PURE__ */ __name((body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS } }), "reply");
var token = /* @__PURE__ */ __name((bytes) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join(""), "token");
var hash = /* @__PURE__ */ __name(async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join(""), "hash");
async function readBody(request) {
  const raw = await request.text();
  if (raw.length > 16e3) throw new Refused(413, "Too long.");
  try {
    const v = JSON.parse(raw);
    if (v && typeof v === "object") return v;
  } catch {
  }
  throw new Refused(400, "That is not JSON.");
}
__name(readBody, "readBody");
var guarded = /* @__PURE__ */ __name(async (f) => {
  try {
    return await f();
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    console.error(e);
    return reply({ error: "The ministry has mislaid something. Try again." }, 500);
  }
}, "guarded");
var worker_default = {
  fetch: /* @__PURE__ */ __name((request, env) => guarded(async () => {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const path = new URL(request.url).pathname;
    if (path === "/") return reply({ backchannel: "open", needs_code: !!env.HOST_CODE });
    if (path === "/api/matches" && request.method === "POST") {
      const wish = await readBody(request);
      if (env.HOST_CODE && await hash(String(wish.code ?? "")) !== await hash(env.HOST_CODE)) throw new Refused(403, "Wrong host code.");
      const id = token(8);
      return env.MATCH.get(env.MATCH.idFromName(id)).fetch("https://match/create", { method: "POST", body: JSON.stringify({ ...wish, id }) });
    }
    const m = path.match(/^\/api\/matches\/([0-9a-f]{16})(\/(?:orders|letters|read|draw))?$/);
    if (!m) throw new Refused(404, "No such office.");
    const inner = new Request(`https://match${m[2] ?? "/"}${new URL(request.url).search}`, request);
    return env.MATCH.get(env.MATCH.idFromName(m[1])).fetch(inner);
  }), "fetch")
};
var Match = class {
  static {
    __name(this, "Match");
  }
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.m = null;
    this.letters = [];
    ctx.blockConcurrencyWhile(async () => {
      this.m = await ctx.storage.get("match") ?? null;
      if (this.m) this.letters = [...(await ctx.storage.list({ prefix: "letter:" })).values()];
    });
  }
  async save(letter = null) {
    const puts = { match: this.m };
    if (letter) puts[`letter:${String(letter.n).padStart(6, "0")}`] = letter;
    await this.ctx.storage.put(puts);
    await this.ctx.storage.setAlarm(nextAlarm(this.m));
  }
  tell(kind) {
    this.ctx.waitUntil(announce(kind, this.m, MAPS[this.m.map], this.env));
  }
  fetch(request) {
    return guarded(async () => {
      const url = new URL(request.url), now = Date.now();
      if (url.pathname === "/create") return this.create(await request.json(), now);
      const secret = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "");
      const body = request.method === "POST" ? await readBody(request) : null, key = await hash(secret);
      const m = this.m, power = m?.keys[key];
      if (!power) throw new Refused(404, "No match answers to that link.");
      const map = MAPS[m.map];
      let resolved = false, letter = null, changed = true;
      if (url.pathname === "/") {
        changed = join(m, power, now);
        if (!changed && Number(url.searchParams.get("rev")) === m.rev) return reply({ rev: m.rev, unchanged: true });
      } else if (!body) throw new Refused(405, "Wrong counter.");
      else if (url.pathname === "/orders") resolved = submit(m, map, power, body, now, bots_default, FRIENDS);
      else if (url.pathname === "/letters") this.letters.push(letter = write(m, power, body, now));
      else if (url.pathname === "/read") changed = markRead(m, power, body);
      else if (url.pathname === "/draw") resolved = vote(m, power, body.yes === true, now);
      if (changed) await this.save(letter);
      if (resolved) this.tell("resolved");
      return reply(view(m, power, this.letters));
    });
  }
  async create({ id, map, ...wish }, now) {
    if (this.m) throw new Refused(409, "That match exists.");
    if (!Object.hasOwn(MAPS, map)) throw new Refused(400, "No such map.");
    const m = createMatch(MAPS[map], wish, { seed: token(8), now }), keys = {};
    m.id = id;
    m.keys = {};
    for (const [p, who] of Object.entries(m.seats)) if (who === "human") {
      keys[p] = token(16);
      m.keys[await hash(keys[p])] = p;
    }
    this.m = m;
    await this.save();
    this.tell("created");
    return reply({ id, keys }, 201);
  }
  async alarm() {
    if (!this.m) return;
    const what = tick(this.m, MAPS[this.m.map], Date.now(), bots_default, FRIENDS);
    if (what === "forget") {
      this.m = null;
      this.letters = [];
      return this.ctx.storage.deleteAll();
    }
    await this.save();
    if (what) this.tell(what);
  }
};

// ../../../../tmp/claude-0/s/730774904316/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../tmp/claude-0/s/730774904316/scratchpad/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-vNaMvt/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../tmp/claude-0/s/730774904316/scratchpad/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-vNaMvt/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Match,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
