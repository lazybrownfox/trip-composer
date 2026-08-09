// Récupère les visuels manquants sur Wikimedia Commons (API publique, sans clé)
// et écrit les crédits dans src/data/photoCredits.js.
//
//   node scripts/fetch-photos.mjs            # tout ce qui manque
//   node scripts/fetch-photos.mjs italie     # une destination
//   node scripts/fetch-photos.mjs --force    # re-télécharge
//   node scripts/fetch-photos.mjs italie --only=milan-navigli,syracuse-gare
//                                             # ne touche (et ne revérifie) que ces slugs

import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const creditsFile = join(root, "src/data/photoCredits.js");

const API = "https://commons.wikimedia.org/w/api.php";
const UA = "trip-composer/0.1 (projet personnel; contact via github)";
const MIN_WIDTH = 1100;

// Requêtes de repli quand le libellé éditorial ne correspond à rien sur Commons.
const queryOverrides = {
  "france/paris-hero": "Paris panorama toits vue générale",
  "italie/rome-hero": "Roman Forum Colosseum skyline panorama",
  "france/paris-cour": "Cour intérieure immeuble haussmannien Paris",
  "france/lyon-hero": "Lyon Fourvière panorama",
  "france/marseille-hero": "\"Marseille vieux port pano\"",
  "france/nice-hero": "Nice Baie des Anges panorama",
  "france/bordeaux-hero": "Bordeaux Place de la Bourse miroir d'eau",
  "france/strasbourg-hero": "Strasbourg Petite France canal",
  "france/food-bordeaux-entrecote": "Entrecôte bordelaise",
  "italie/rome-hero": "Roma vista dal Gianicolo",
  "italie/florence-hero": "\"Vista de Florencia desde Piazzale Michelangelo, Italia, 2022-09-18, DD 212-214 HDR\"",
  "italie/venise-hero": "Venezia Canal Grande panorama",
  "italie/venise-burano": "Burano case colorate",
  "italie/naples-hero": "\"Napoli - Maschio Angioino - 202209302342 3\"",
  "italie/naples-spaccanapoli": "Spaccanapoli",
  "italie/naples-sansevero": "Cappella Sansevero Napoli",
  "italie/milan-hero": "Milan Duomo square panorama",
  "italie/milan-navigli": "Navigli Milano",
  "italie/palerme-hero": "Palermo panorama",
  "italie/palerme-ballaro": "Mercato Ballarò Palermo",
  "italie/palerme-palatine": "Cappella Palatina Palermo",
  "italie/catane-hero": "Piazza del Duomo Catania Panorama",
  "italie/catane-pescheria": "Pescheria Catania mercato",
  "italie/catane-etna": "Etna Rifugio Sapienza",
  "italie/syracuse-hero": 'incategory:"Aerial photographs of Syracuse" incategory:"Etna 2021 eruptions"',
  "italie/syracuse-duomo": "Duomo Ortigia Siracusa",
  "italie/food-milan-cotoletta": "Cotoletta alla milanese",
  "italie/food-palerme-arancine": "Arancini",
  "italie/food-palerme-panelle": "Panelle",
  "italie/food-catane-granita": "Granita siciliana brioche",
  "italie/food-naples-caffe": "Espresso caffè tazzina",
  "italie/food-syracuse-gamberi": "Gamberi",
  "georgie/tbilissi-hero": "Tbilisi panorama",
  "georgie/kazbegi-hero": "Gergeti Trinity Church Mt Kazbek",
  "georgie/sighnaghi-hero": "\"St. George's Church in Sighnaghi Panorama\"",
  "georgie/koutaissi-hero": "Kutaisi city",
  "georgie/mestia-hero": "Mestia with Svan towers",
  "georgie/batoumi-hero": "Batumi seafront",
  "georgie/vardzia-hero": "Vardzia 35702172390",
  "icelande/akureyri-hero": "Akureyri Panorama 2018 gje",
  "georgie/tbilissi-aeroport": "Tbilisi International Airport",
  "georgie/koutaissi-aeroport": "Kutaisi International Airport",
  "georgie/batoumi-gare": "Batumi railway station",
  "georgie/food-vardzia-tone": "Shoti bread tone",
  "georgie/food-vardzia-truite": "Grilled trout",
  "georgie/food-vardzia-borjomi": "Borjomi mineral water",
  "georgie/food-kazbegi-guda": "Guda cheese",
  "georgie/food-sighnaghi-qvevri": "Qvevri wine",
  "georgie/food-kazbegi-khinkali": "Khinkali plate",
  "turquie/konya-sema": "Whirling dervishes Konya",
  "turquie/konya-alaeddin": "Alaeddin Hill Konya",
  "turquie/pamukkale-denizli": "Denizli railway station",
  "turquie/pamukkale-hierapolis": "Hierapolis travertine terraces",
  "turquie/food-pamukkale-kaymak": "Clotted cream kaymak",
  "turquie/food-pamukkale-incir": "Dried figs Turkey",
  "turquie/selcuk-aqueduc": "Selcuk aqueduct storks",
  "turquie/food-selcuk-dut-sarabi": "Mulberry wine",
  "turquie/food-selcuk-lokum": "Turkish delight lokum",
  "turquie/food-bodrum-cipura": "Grilled sea bream",
  "turquie/food-bodrum-mandalina": "Tangerine mandarin",
  "turquie/food-bodrum-raki": "Raki Turkish drink",
  "turquie/food-antalya-piyaz": "Piyaz bean salad Turkish",
  "turquie/food-antalya-sira": "Grape must sira Turkish",
  "turquie/food-antalya-portakal": "Orange harvest Antalya",
  "turquie/food-cappadoce-vin": "Cappadocia vineyard wine",
  "icelande/reykjavik-hero": "\"Panorama of Reykjavík and Hallgrímskirkja\"",
  "icelande/reykjavik-harpa": "Harpa concert hall Reykjavik",
  "icelande/food-reykjavik-pylsur": "Icelandic hot dog stand",
  "icelande/selfoss-hero": "Selfoss 0722",
  "icelande/selfoss-geysir": "Strokkur geyser eruption",
  "chine/suzhou-hero": "Humble Administrator's Garden Suzhou November 2017 002",
  "icelande/food-selfoss-tomatsupa": "Fridheimar tomato soup greenhouse",
  "icelande/vik-hero": "Vik i Myrdal black church",
  "icelande/food-vik-skyr-blaber": "Skyr blueberries bowl",
  "icelande/food-hofn-humar": "Grilled langoustine Iceland",
  "icelande/food-hofn-humarsupa": "Lobster soup bowl",
  "icelande/myvatn-hero": "Hverfjall Crater Myvatn Lake panoramio",
  "icelande/myvatn-baths": "Myvatn Nature Baths",
  "icelande/food-myvatn-hverabraud": "Geothermal rye bread Iceland",
  "icelande/food-myvatn-silungur": "Smoked Arctic char",
  "icelande/food-myvatn-skyr": "Skyr farm Iceland",
  "icelande/akureyri-baleines": "Whale watching Husavik boat",
  "icelande/food-akureyri-glace": "Ice cream shop Akureyri",
  "icelande/food-akureyri-fjardarfiskur": "Fresh fish fillet fjord",
  "icelande/food-akureyri-rugbraud": "Icelandic rye bread rugbraud",
  "icelande/stykkisholmur-port": "Stykkisholmur harbour Iceland",
  "icelande/food-stykkisholmur-hardfiskur": "Dried fish hardfiskur Iceland",
  "cote-d-ivoire/grand-bassam-vieux-bassam": "Grand-Bassam colonial architecture",
  "cote-d-ivoire/grand-bassam-plage": "Grand-Bassam beach Ivory Coast",
  "cote-d-ivoire/food-grand-bassam-alloco": "Fried plantain alloco",
  "cote-d-ivoire/assinie-lagune": "Aby lagoon Ivory Coast",
  "cote-d-ivoire/assinie-embouchure": "Ivory Coast lagoon river mouth",
  "cote-d-ivoire/food-assinie-coco": "Fresh coconut beach",
  "cote-d-ivoire/food-san-pedro-kedjenou": "Kedjenou chicken Ivorian stew",
  "cote-d-ivoire/man-hero": "Man Ivory Coast mountains",
  "cote-d-ivoire/man-pont-lianes": "Liana vine bridge West Africa",
  "cote-d-ivoire/food-man-poulet": "Grilled chicken street food Africa",
  "cote-d-ivoire/food-man-foutou": "Foutou banane sauce arachide",
  "cote-d-ivoire/korhogo-marche": "Korhogo market Ivory Coast",
  "chine/xian-wall": "Xi'an city wall Ming",
  "chine/xian-hero": "Xi'an Bell Tower night",
  "chine/shenzhen-hero": "Shenzhen West at dust2021",
  "chine/guilin-hero": "Elephant Trunk Hill Guilin",
  "chine/chongqing-gare": "\"Chongqingxi station\"",
  "chine/hong-kong-gare": "\"Hong Kong West Kowloon Station south facade\"",
  "chine/xian-gare": "\"Xi'an North Railway Station (South)\"",
  "chine/guilin-elephant": "Elephant Trunk Hill Guilin",
  "chine/guilin-liriver": "Li River Guilin karst cruise",
  "chine/guilin-gare": "Guilin railway station",
  "chine/food-hong-kong-fishballs": "Curry fish balls Hong Kong",
  "usa/newyork-highline": "High Line park Chelsea New York",
  "usa/food-newyork-bagel": "New York bagel with cream cheese",
  "usa/food-newyork-pizza": "New York pizza slice",
  "usa/nashville-studio-b": "RCA Studio B Nashville",
  "usa/nashville-broadway": "Broadway honky tonk Nashville",
  "usa/neworleans-bayou": "Louisiana bayou boat tour",
  "usa/food-neworleans-gumbo": "Gumbo bowl Louisiana",
  "usa/food-neworleans-poboy": "Po boy sandwich New Orleans",
  "usa/santafe-palace": "Palace of the Governors Santa Fe",
  "usa/food-santafe-chile": "New Mexico green chile",
  "usa/food-santafe-posole": "Posole stew New Mexico",
  "usa/flagstaff-grand-canyon": "Grand Canyon South Rim",
  "usa/flagstaff-sedona": "Sedona red rocks Oak Creek",
  "usa/food-flagstaff-frybread": "Navajo fry bread",
  "usa/food-flagstaff-pricklypear": "Prickly pear lemonade",
  "usa/sanfrancisco-cablecar": "San Francisco cable car Lombard Street",
  "usa/food-sanfrancisco-chowder": "Clam chowder bread bowl San Francisco",
  "usa/food-sanfrancisco-burrito": "Mission burrito San Francisco",
  "usa/food-santafe-chile": "Hatch green chile New Mexico",
  "usa/food-santafe-posole": "Pozole New Mexico",
  "usa/food-sanfrancisco-crab": "Dungeness crab San Francisco",
  "usa/food-losangeles-taco": "Fish taco Los Angeles",
  "usa/food-losangeles-burger": "In-N-Out burger animal style",
  "chine/food-hong-kong-dimsum": "Dim sum dumplings Hong Kong",
  "chine/food-hong-kong-eggtart": "Portuguese egg tart Hong Kong",
  "chine/food-shenzhen-street": "Dongmen street food Shenzhen",
  "chine/food-shenzhen-coconut": "coconut chicken soup dish",
  "chine/food-shenzhen-oysters": "Grilled oysters Shenzhen",
  "chine/food-guilin-noodles": "Guilin mifan noodles",
  "chine/food-guilin-goose": "Cantonese roast goose",
  "chine/food-chongqing-noodles": "Chongqing xiaomian noodles",
  "chine/food-chongqing-hotpot": "Sichuan hot pot restaurant",
  "chine/food-chongqing-suanlafen": "suanlafen sweet potato noodle soup",
  "chine/food-xian-biangbiang": "Biangbiang noodles Xi'an",
  "chine/food-suzhou-noodles": "Suzhou noodle soup",
  "chine/chongqing-hero": "Chongqing skyline",
  "suisse/geneve-hero": "\"Jet d'eau, Lake Geneva (Ank Kumar) 02\"",
  "suisse/lucerne-hero": "Kapellbrücke Lucerne panorama",
  "suisse/bale-hero": "Basel Munster Rhine panorama",
  "suisse/st-moritz-hero": "St Moritz lake Engadin panorama",
  "suisse/interlaken-hero": "\"Interlaken West at the River Aare with Mönch and Jungfrau mountains\"",
  "cote-d-ivoire/abidjan-hero": "Abidjan Plateau skyline lagoon",
  "cote-d-ivoire/san-pedro-hero": "\"Port autonome de San-Pédro (Bosson) (1)\"",
  "cote-d-ivoire/yamoussoukro-hero": "Basilica of Our Lady of Peace Yamoussoukro",
  "cote-d-ivoire/korhogo-hero": "Grande Mosquée Korhogo",
  "italie/palerme-hero": "Teatro Massimo Palermo facciata",
  "turquie/konya-hero": "\"Mevlana Müzesi 01\"",
  "turquie/antalya-hero": "\"Antalya kaleiçi 2\"",
  "turquie/cappadoce-hero": "\"CAPPADOCIA Göreme National Park and the Rock Sites. World Heritage List. Turkey. Hot Air Ballooning Cappadocia\"",
  "turquie/istanbul-hero": "\"Historical peninsula and modern skyline of Istanbul\"",
  "turquie/selcuk-hero": "\"Ayasuluk Castle, Selcuk\"",
  "usa/nashville-hero": "Nashville skyline downtown Cumberland River",
  "usa/sanfrancisco-hero": "San Francisco skyline Golden Gate Bridge",
  "usa/santafe-hero": "Santa Fe Plaza New Mexico adobe",
  "usa/neworleans-hero": "New Orleans French Quarter skyline Mississippi",
  "usa/newyork-hero": "Manhattan skyline Empire State Building",
  "usa/flagstaff-hero": "Clark Telescope Dome Lowell Observatory Flickr brewbooks",
  "usa/losangeles-hero": "Los Angeles skyline downtown panorama",
  "icelande/hofn-hero": "Hofn Iceland harbour",
  "russie/iekaterinbourg-hero": "Yekaterinburg skyline",
  "russie/sotchi-hero": "Sochi view",
  "russie/souzdal-hero": "SuzdalPanoramaC 9345",
  "russie/moscou-hero": "\"Saint Basil's Cathedral and the Red Square\"",
  "russie/saint-petersbourg-hero": "\"Saint Petersburg Hermitage from Neva 01\"",
  "russie/kazan-hero": "\"Kazan Kremlin exterior view 08-2016 img3\"",
  "russie/listvianka-hero": "\"Listvyanka poselok\"",
};

// Le carnet écrit les lieux en français, Commons les classe en italien ou en
// anglais : sans ces équivalences, aucune photographie de Venezia ne serait
// reconnue comme vénitienne.
const placeAliases = {
  Italie: ["Italy"],
  Iekaterinbourg: ["Yekaterinburg", "Ekaterinburg"],
  Sotchi: ["Sochi"],
  Souzdal: ["Suzdal"],
  Moscou: ["Moscow"],
  "Saint-Pétersbourg": ["Saint Petersburg", "Petersburg"],
  Listvianka: ["Listvyanka"],
  Cappadoce: ["Cappadocia", "Göreme"],
  Géorgie: ["Georgia"],
  Tbilissi: ["Tbilisi"],
  Koutaïssi: ["Kutaisi"],
  Batoumi: ["Batumi"],
  Sighnaghi: ["Signagi"],
  Kazbegi: ["Stepantsminda"],
  Guerguéti: ["Gergeti"],
  Abanotoubani: ["Abanotubani"],
  Ananouri: ["Ananuri"],
  Ouchgouli: ["Ushguli"],
  Guélati: ["Gelati"],
  Baghrati: ["Bagrati"],
  Prométhée: ["Prometheus"],
  Bodbé: ["Bodbe"],
  Khertvissi: ["Khertvisi"],
  Akhaltsikhé: ["Akhaltsikhe"],
  Svanétie: ["Svaneti"],
  Khatchapouri: ["Khachapuri"],
  imérouli: ["Imeruli"],
  adjarouli: ["Adjaruli"],
  Tchourtchkhela: ["Churchkhela"],
  Tchakapouli: ["Chakapuli"],
  Tchatcha: ["Chacha"],
  Koubdari: ["Kubdari"],
  Tachmidjabi: ["Tashmijabi"],
  Tchvichtari: ["Chvishtari"],
  Adjapsandali: ["Ajapsandali"],
  Chine: ["China"],
  "Xi’an": ["Xi'an", "Xian"],
  Rome: ["Roma"],
  Florence: ["Firenze"],
  Venise: ["Venezia", "Venice"],
  Naples: ["Napoli"],
  Milan: ["Milano"],
  Palerme: ["Palermo"],
  Catane: ["Catania"],
  Syracuse: ["Siracusa"],
  Ortygie: ["Ortigia", "Ortygia"],
  Genève: ["Geneva"],
  Lucerne: ["Luzern"],
  Bâle: ["Basel"],
  "Saint-Moritz": ["St Moritz", "St. Moritz"],
};

// Quelques plats se rangent sous un autre nom que celui du carnet.
const expectOverrides = {
  "georgie/food-vardzia-tone": ["Shoti", "Tonis"],
  "georgie/food-vardzia-truite": ["Trout"],
  "georgie/food-vardzia-borjomi": ["Borjomi"],
  "georgie/food-kazbegi-guda": ["Guda"],
  "georgie/food-sighnaghi-qvevri": ["Qvevri"],
  "italie/food-palerme-arancine": ["Arancine", "Arancini", "Arancina"],
  "italie/food-palerme-panelle": ["Panelle", "Panella"],
  "italie/food-naples-caffe": ["Caffè", "Espresso", "Coffee"],
  "italie/food-syracuse-gamberi": ["Gamberi", "Gambero"],
  "chine/xian-wall": ["City Wall"],
  "chine/xian-hero": ["Bell Tower"],
  "chine/guilin-elephant": ["Elephant Trunk Hill", "Elephant Hill"],
  "chine/guilin-liriver": ["Li River Guilin"],
  "chine/guilin-gare": ["Guilin"],
  "chine/food-hong-kong-fishballs": ["Fish Balls"],
  "chine/food-hong-kong-dimsum": ["Dumplings", "Cantonese"],
  "chine/food-hong-kong-eggtart": ["Egg Tart"],
  "chine/food-shenzhen-street": ["Dongmen", "Shenzhen"],
  "chine/food-shenzhen-coconut": ["Coconut Chicken"],
  "chine/food-shenzhen-oysters": ["Oysters", "Shenzhen"],
  "chine/food-guilin-noodles": ["Guilin Noodles", "Mifen", "Mifan"],
  "chine/food-guilin-goose": ["Roast Goose"],
  "chine/food-chongqing-noodles": ["Xiaomian", "Chongqing Noodles"],
  "chine/food-chongqing-hotpot": ["Hotpot"],
  "chine/food-chongqing-suanlafen": ["Suanlafen", "Vermicelli"],
  "chine/food-xian-biangbiang": ["Biangbiang"],
  "chine/food-suzhou-noodles": ["Suzhou Noodle"],
  "usa/food-sanfrancisco-burrito": ["Mission", "Burrito"],
  "usa/food-santafe-chile": ["Hatch", "Chile", "Chili"],
  "usa/food-santafe-posole": ["Pozole", "Posole"],
  "italie/palerme-hero": ["Teatro Massimo"],
  "usa/flagstaff-hero": ["Lowell Observatory"],
  "turquie/konya-hero": ["Mevlana", "Müzesi"],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Commons limite fortement les rafales : on ralentit et on réessaie.
async function politeFetch(url, attempt = 0) {
  const response = await fetch(url, { headers: { "User-Agent": UA, "Accept-Encoding": "gzip" } });
  if (response.status === 429 && attempt < 5) {
    const wait = 2000 * 2 ** attempt;
    console.log(`    … 429, nouvelle tentative dans ${wait / 1000} s`);
    await sleep(wait);
    return politeFetch(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

async function exists(path) {
  try {
    const info = await stat(path);
    return info.size > 0;
  } catch {
    return false;
  }
}

async function commonsSearch(query) {
  const url = new URL(API);
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: "8",
    prop: "imageinfo|categories",
    cllimit: "50",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1800",
  }).toString();

  const response = await politeFetch(url);
  const payload = await response.json();
  const pages = Object.values(payload.query?.pages ?? {});

  return pages
    .map((page) => ({ page, info: page.imageinfo?.[0] }))
    .filter(({ info }) => info && /jpeg|png/.test(info.mime) && info.width >= MIN_WIDTH)
    .sort((a, b) => (a.page.index ?? 99) - (b.page.index ?? 99))
    .map(({ page, info }) => ({
      title: page.title,
      // Deux lectures : le seul titre, puis le titre et ses catégories. Une
      // image qui nomme son sujet vaut mieux qu'une image simplement rangée
      // à côté — « Milanesa » est classée sous cotoletta, ce n'en est pas une.
      titleHaystack: normalize(page.title),
      haystack: normalize(
        [page.title, ...(page.categories ?? []).map((category) => category.title)].join(" "),
      ),
      url: info.thumburl ?? info.url,
      descriptionUrl: info.descriptionurl,
      author: stripTags(info.extmetadata?.Artist?.value ?? "Auteur inconnu"),
      license: info.extmetadata?.LicenseShortName?.value ?? "voir Commons",
    }));
}

// Encadré d'espaces : la comparaison se fait mot à mot, sinon « comparison »
// validerait « Paris ».
function normalize(value) {
  return ` ${value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .toLowerCase()
    .trim()} `;
}

// Commons renvoie volontiers un toit de Copenhague pour « Paris rooftops ».
// On n'accepte donc une image que si son titre ou ses catégories nomment le sujet.
// Comparaison mot à mot, au préfixe près : « croissants » vaut « croissant »,
// mais « comparison » ne vaut pas « Paris ».
function namesSubject(haystack, expect) {
  return Boolean(subjectIn(haystack, expect));
}

function subjectIn(haystack, expect) {
  const words = haystack.trim().split(" ");
  return expect.find((token) => {
    // Un intitulé de plusieurs mots les exige tous : « Risotto alla milanese »
    // ne peut pas être validé par le premier risotto venu.
    const parts = normalize(token).trim().split(" ").filter((part) => part.length >= 4);
    if (!parts.length) return false;
    return parts.every((needle) => words.some((word) => sameWord(word, needle)));
  });
}

// Tolère l'accord et le pluriel — « croissants » vaut « croissant » — mais pas
// l'abréviation : « Milan » ne vaut pas « milanese ».
function sameWord(word, needle) {
  if (word.length < 4) return false;
  if (word === needle) return true;
  if (Math.abs(word.length - needle.length) > 2) return false;
  return word.startsWith(needle) || needle.startsWith(word);
}

// Un plat porte souvent un nom propre — Margherita, Norma, Cassata, Spritz.
// Nommer le sujet ne suffit donc pas : l'image doit aussi être rangée quelque
// part dans la cuisine, sinon on ramène une affiche d'opéra pour une pizza.
const foodWords = [
  "food", "foods", "cuisine", "cuisines", "dish", "dishes", "culinary", "gastronom",
  "recipe", "recipes", "cooking", "cooked", "kitchen", "meal", "meals", "restaurant",
  "trattoria", "osteria", "bistro", "brasserie", "cafe", "coffee", "espresso",
  "drink", "drinks", "beverage", "cocktail", "aperitif", "wine", "beer",
  "pizza", "pizzas", "pasta", "pastas", "risotto", "bread", "breads", "sandwich",
  "pastry", "pastries", "dessert", "desserts", "cake", "cakes", "biscuit", "cookies",
  "confectionery", "sweets", "ice", "gelato", "cheese", "seafood", "shrimp", "prawns",
  "fish", "sardines", "meat", "beef", "steak", "veal", "pork", "soup", "salad",
  "vegetables", "artichokes", "eggplant", "oyster", "oysters", "plate", "plates",
  "eating", "snack", "street",
];

function looksEdible(haystack) {
  const words = haystack.trim().split(" ");
  return words.some((word) => foodWords.some((token) => word.startsWith(token)));
}

function matches(candidate, entry, haystack = candidate.haystack) {
  if (!namesSubject(haystack, entry.expect)) return false;
  return entry.kind !== "food" || looksEdible(candidate.haystack);
}

// Les titres explicites d'abord, les rattachements par catégorie ensuite.
// Une photographie déjà retenue ailleurs est écartée : deux villes ne peuvent
// pas illustrer le même khinkali.
function bestMatch(results, entry, used) {
  const free = results.filter((candidate) => !used.has(candidate.title));
  return (
    free.find((candidate) => matches(candidate, entry, candidate.titleHaystack)) ??
    free.find((candidate) => matches(candidate, entry))
  );
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function stripTags(value) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);
}

// Chaque image du jeu de données devient une requête : le libellé éditorial,
// remis dans son contexte de ville.
function manifestOf(destination) {
  const entries = [];
  const seen = new Set();
  const push = (path, query, expect, kind = "place", subject = query) => {
    if (!path?.startsWith("/images/generated/") || seen.has(path)) return;
    seen.add(path);
    const slug = path.replace("/images/generated/", "").replace(/\.jpg$/, "");
    // Le sujet seul en repli : plus la requête est longue, plus Commons exige
    // que tous les mots tombent juste, et plus le résultat risque d'être vide.
    const queries = queryOverrides[slug]
      ? [queryOverrides[slug]]
      : kind === "food"
        ? [localise(query), `${localise(query)} cuisine`, `${localise(query)} food`]
        : [...new Set([localise(query), localise(subject)])];
    entries.push({ path, slug, queries, expect: expectOverrides[slug] ?? withAliases(expect), kind });
  };

  destination.cities.forEach((city) => {
    const place = city.city.split(" · ")[0];
    push(city.heroImage, `${place} ${destination.country}`, [place], "place", place);
    push(city.image, `${place} ${destination.country}`, [place], "place", place);
    // Un lieu est reconnu par son nom propre ou, à défaut, par sa ville.
    city.pois?.forEach((poi) =>
      push(poi.image, `${poi.name} ${place}`, [...properNouns(poi.name), place], "place", poi.name),
    );
    // Un plat se cherche sous son seul nom — le qualifier de sa cuisine vide la
    // recherche — et ne peut être validé que par ce nom.
    city.profile?.foodMoments?.forEach((moment) =>
      push(moment.image, moment.title, [longestWord(moment.title), moment.title], "food"),
    );
  });

  return entries;
}

const stopWords = new Set([
  "le", "la", "les", "de", "des", "du", "un", "une", "et", "au", "aux", "sur",
  "dans", "quartier", "marche", "gare", "les", "vers", "the", "of",
]);

function properNouns(label) {
  return label
    .split(/[\s,'’]+/)
    .filter((word) => word.length > 3 && !stopWords.has(normalize(word).trim()))
    .slice(0, 3);
}

function withAliases(tokens) {
  return tokens.flatMap((token) => [token, ...(placeAliases[token] ?? [])]);
}

// La recherche Commons exige que tous les mots correspondent : une requête
// française sur un sujet géorgien ou italien ne trouve rien. On rend donc à
// chaque mot connu sa forme locale avant d'interroger.
function localise(text) {
  return text
    .split(" ")
    .map((word) => placeAliases[word]?.[0] ?? word)
    .join(" ");
}

function longestWord(label) {
  return label
    .split(/[\s,'’]+/)
    .sort((a, b) => b.length - a.length)[0];
}

async function download(url, target) {
  const response = await politeFetch(url);
  const buffer = Buffer.from(await response.arrayBuffer());
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, buffer);
  return buffer.length;
}

async function loadCredits() {
  try {
    const source = await readFile(creditsFile, "utf8");
    const json = source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1);
    return JSON.parse(json);
  } catch {
    return {};
  }
}

async function saveCredits(credits) {
  const sorted = Object.fromEntries(Object.entries(credits).sort(([a], [b]) => a.localeCompare(b)));
  const body = [
    "// Généré par scripts/fetch-photos.mjs — visuels Wikimedia Commons.",
    "// Chaque entrée porte l'auteur, la licence et la page source de l'image.",
    `const photoCredits = ${JSON.stringify(sorted, null, 2)};`,
    "",
    "export default photoCredits;",
    "",
  ].join("\n");
  await writeFile(creditsFile, body);
}

// Relit les fichiers déjà présents : si la source enregistrée ne nomme pas le
// sujet, l'image part au panier et sera reprise au passage suivant.
async function verify(manifest, credits) {
  const rejected = [];
  for (const entry of manifest) {
    const target = join(publicDir, entry.path);
    if (!(await exists(target))) continue;
    const credit = credits[entry.path];
    const source = safeDecode(credit?.source ?? "");
    // On ne fait pas confiance au sujet enregistré : il a pu être validé sous
    // une règle plus lâche. Le nom de fichier est reconfronté aux règles du
    // jour, et un plat récupéré avant le garde-fou culinaire est repris.
    const guarded = entry.kind !== "food" || credit?.kind === "food";
    if (!guarded || !namesSubject(normalize(`${credit?.file ?? ""} ${source}`), entry.expect)) {
      await rm(target, { force: true });
      delete credits[entry.path];
      rejected.push(`${entry.slug} ← ${source || "sans source"}`);
    }
  }
  return rejected;
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyArg = args.find((arg) => arg.startsWith("--only="));
  // Restreint le passage (téléchargement ET revérification) à ces slugs :
  // le reste du pays, déjà en place, n'est ni relu ni retouché.
  const onlySlugs = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",")) : null;
  const only = args.filter((arg) => !arg.startsWith("--"));

  const ids = only.length ? only : ["france", "italie"];
  const credits = await loadCredits();
  const missing = [];
  let fetched = 0;
  let skipped = 0;

  for (const id of ids) {
    const destination = (await import(join(root, "src/data", `${id}.js`))).default;
    const manifest = onlySlugs
      ? manifestOf(destination).filter((entry) => onlySlugs.has(entry.slug))
      : manifestOf(destination);
    console.log(`\n${destination.country} — ${manifest.length} visuels`);

    // Les fichiers déjà crédités pour ce pays sont réputés pris.
    const used = new Set(
      manifest.map((entry) => credits[entry.path]?.file).filter(Boolean),
    );
    const rejected = await verify(manifest, credits);
    if (rejected.length) {
      console.log(`  ${rejected.length} visuels écartés, hors sujet :`);
      rejected.forEach((item) => console.log(`    ↺ ${item}`));
    }

    for (const entry of manifest) {
      const target = join(publicDir, entry.path);
      if (!force && (await exists(target))) {
        skipped += 1;
        continue;
      }

      try {
        let pick = null;
        let seenResults = 0;
        for (const query of entry.queries) {
          const results = await commonsSearch(query);
          seenResults += results.length;
          pick = bestMatch(results, entry, used);
          if (pick) break;
          await sleep(900);
        }
        const subject = pick ? subjectIn(pick.haystack, entry.expect) : null;
        if (!pick) {
          const tried = entry.queries.map((query) => `« ${query} »`).join(", ");
          missing.push(`${entry.slug} · ${tried} (attendu : ${entry.expect.join(" / ")})`);
          console.log(`  ✗ ${entry.slug} — ${seenResults} résultats, aucun ne nomme le sujet`);
          continue;
        }
        const bytes = await download(pick.url, target);
        used.add(pick.title);
        credits[entry.path] = {
          author: pick.author,
          license: pick.license,
          source: pick.descriptionUrl,
          file: pick.title,
          subject,
          kind: entry.kind,
        };
        fetched += 1;
        console.log(`  ✓ ${entry.slug} — ${pick.title.replace("File:", "")}`);
      } catch (error) {
        missing.push(`${entry.slug} · ${error.message}`);
        console.log(`  ✗ ${entry.slug} — ${error.message}`);
      }

      await sleep(900);
    }
  }

  await saveCredits(credits);

  console.log(`\n${fetched} téléchargés · ${skipped} déjà présents · ${missing.length} manquants`);
  if (missing.length) {
    console.log("\nÀ reprendre à la main (ajouter une entrée dans queryOverrides) :");
    missing.forEach((item) => console.log(`  ${item}`));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
