const asset = (slug) => `/images/generated/chine/${slug}.jpg`;

const cities = [
  {
    id: "hong-kong",
    stay: {"area":"Sheung Wan ou Tsim Sha Tsui","note":"Une rive pour les ruelles, l’autre pour la skyline au réveil."},
    city: "Hong Kong",
    subtitle: "La ville verticale",
    region: "sud",
    priority: 1,
    idealDays: 2,
    minDays: 1,
    maxDays: 3,
    coordinates: [22.3193,114.1694],
    gateway: true,
    description: "Prendre de la hauteur au Peak, traverser les marchés de Kowloon et retrouver le calme du temple Man Mo.",
    tags: ["Victoria Peak","Kowloon","Temple Man Mo"],
    intro: "À Hong Kong, la ville se lit en coupes verticales : un ferry au ras de l'eau, un temple dans l'ombre, puis les tours qui disparaissent dans l'humidité.",
    ambience: ["Atmosphère","Kowloon après la pluie"],
    cuisine: ["À goûter","Dim sum à Central"],
    monument: ["À voir","Temple Man Mo"],
    image: asset("hong-kong-hero"),
    heroImage: asset("hong-kong-hero"),
    center: [22.295,114.164],
    cityZoom: 12,
    atmosphere: "rain",
    restaurant: {"name":"Luk Yu Tea House","address":"24–26 Stanley Street, Central","specialty":"Dim sum traditionnel et thé au jasmin"},
    pois: [
      {"name":"Gare de West Kowloon","note":"Le point d’entrée ferroviaire","coordinates":[22.3048,114.1615],"image":asset("hong-kong-gare"),"eyebrow":"Arrivée · Jour 1","title":"Entrer par la ville verticale","description":"À la sortie du train, marcher vers le front de mer de West Kowloon. La skyline sert immédiatement de boussole et donne l’échelle du voyage.","address":"Austin Road West, Tsim Sha Tsui, Kowloon","timing":"45 min · idéal en fin d’après-midi","tip":"Passer par l’Art Park pour une première vue dégagée sur Victoria Harbour."},
      {"name":"Victoria Peak","note":"La ville depuis la crête","coordinates":[22.2759,114.1455],"image":asset("hong-kong-peak"),"eyebrow":"Prendre de la hauteur","title":"Lire Hong Kong depuis la crête","description":"Monter avant le coucher du soleil, attendre que les premières lumières apparaissent, puis redescendre à pied par Old Peak Road.","address":"Peak Tower, 128 Peak Road","timing":"2 h · une heure avant le coucher du soleil","tip":"Lugard Road offre une vue plus calme que la terrasse principale."},
      {"name":"Temple Man Mo","note":"Encens et silence","coordinates":[22.2849,114.1501],"image":asset("hong-kong-temple"),"eyebrow":"Un seuil de silence","title":"Sous les spirales d’encens","description":"Le temple condense le contraste de la ville : pénombre, bois sculpté et fumée lente, à quelques pas des galeries de Hollywood Road.","address":"124–126 Hollywood Road, Sheung Wan","timing":"40 min · le matin","tip":"Entrer doucement, laisser les habitués prier et photographier sans flash."},
      {"name":"Temple Street","note":"Le marché après la pluie","coordinates":[22.3069,114.1695],"image":asset("hong-kong-templestreet"),"eyebrow":"Kowloon · Après 19 h","title":"Finir la journée dans la rue","description":"Entre étals, enseignes et petites cantines, Temple Street se découvre sans itinéraire précis. Les rues latérales sont souvent les plus photogéniques.","address":"Temple Street, Jordan, Kowloon","timing":"1 h 30 · après 19 h","tip":"Prévoir de l’espèce en petite quantité, même si Alipay reste généralement accepté."},
    ],
    profile: {
          "population": "≈ 7,5 M",
          "populationNote": "habitants · territoire",
          "language": "Cantonais · anglais",
          "history": {
                "year": "1841",
                "text": "Le port entre dans une nouvelle ère maritime qui façonne encore son architecture et ses circulations."
          },
          "local": {
                "label": "Le mercredi soir",
                "title": "Happy Valley",
                "text": "Les courses hippiques du mercredi soir font partie du paysage social hongkongais."
          },
          "food": {
                "label": "Dans la rue",
                "title": "Fish balls au curry",
                "text": "À chercher autour de Temple Street, servis brûlants dans un petit bol."
          },
          "speech": { "lang": "zh-HK", "label": "cantonais", "hanzi": "香港", "roman": "hoeng gong" },
          "foodMoments": [
                {
                      "title": "Fish balls au curry",
                      "note": "Temple Street, après 19 h",
                      "hanzi": "咖喱魚蛋",
                      "roman": "gaa lei jyu daan",
                      "image": asset("food-hong-kong-fishballs"),
                      "rotation": "-3.5deg"
                },
                {
                      "title": "Dim sum du matin",
                      "note": "Chariots et théières, à Central",
                      "hanzi": "點心",
                      "roman": "dim sam",
                      "image": asset("food-hong-kong-dimsum"),
                      "rotation": "2deg"
                },
                {
                      "title": "Dàn tàt",
                      "note": "Tartelettes à l’œuf, sorties du four",
                      "hanzi": "蛋撻",
                      "roman": "daan taat",
                      "image": asset("food-hong-kong-eggtart"),
                      "rotation": "-1.5deg"
                }
          ]
    },
  },
  {
    id: "shenzhen",
    stay: {"area":"Nanshan, autour d’OCT Loft","note":"Quartier créatif, à distance de marche des tables du soir."},
    city: "Shenzhen",
    subtitle: "Le futur au présent",
    region: "sud",
    priority: 3,
    idealDays: 1,
    minDays: 1,
    maxDays: 2,
    coordinates: [22.5431,114.0579],
    gateway: false,
    description: "Architecture audacieuse, parcs suspendus et énergie de capitale mondiale de la tech.",
    tags: ["Ping An","OCT Loft","Baie de Shenzhen"],
    intro: "Ici, le futur n'est pas une promesse. Il se reflète déjà dans les façades, traverse les parcs et arrive avec le prochain train.",
    ambience: ["Atmosphère","La baie au crépuscule"],
    cuisine: ["À goûter","Oie rôtie cantonaise"],
    monument: ["Architecture","Ping An Finance Centre"],
    image: asset("shenzhen-hero"),
    heroImage: asset("shenzhen-hero"),
    center: [22.55,114.02],
    cityZoom: 11,
    atmosphere: "light",
    restaurant: {"name":"Runyuan Siji Coconut Chicken","address":"Xiangshan East Street, OCT Loft, Nanshan","specialty":"Fondue de poulet au lait de coco"},
    pois: [
      {"name":"Gare de Shenzhen North","note":"Arrivée du GaoTie","coordinates":[22.6096,114.0295],"image":asset("shenzhen-gare"),"eyebrow":"Arrivée · Jour 3","title":"Quatorze minutes vers le futur","description":"Le passage depuis Hong Kong est presque instantané. La grande halle de Shenzhen North pose le décor : échelle monumentale, flux précis, lignes tendues.","address":"28 Zhiyuan Middle Road, Longhua District","timing":"30 min · correspondance métro ligne 4","tip":"Garder le passeport à portée de main jusqu’à la sortie complète de la gare."},
      {"name":"Ping An Finance Centre","note":"La tour comme repère","coordinates":[22.5365,114.0504],"image":asset("shenzhen-pingan"),"eyebrow":"Futian · Architecture","title":"Une ville dessinée à la verticale","description":"Depuis le Civic Center jusqu’à Ping An, l’axe urbain révèle la démesure très maîtrisée de Shenzhen.","address":"5033 Yitian Road, Futian District","timing":"1 h 30 · lumière de fin de journée","tip":"Commencer au Civic Center puis avancer vers la tour pour faire évoluer les perspectives."},
      {"name":"OCT Loft","note":"Anciennes usines créatives","coordinates":[22.5408,113.9879],"image":asset("shenzhen-octloft"),"eyebrow":"Nanshan · Pause créative","title":"Le futur à échelle humaine","description":"Des ateliers, librairies, cafés et galeries occupent les anciennes structures industrielles. C’est la respiration idéale entre deux skylines.","address":"Enping Street, Overseas Chinese Town, Nanshan","timing":"2 h · milieu d’après-midi","tip":"Rester jusqu’au dîner : notre adresse se trouve directement dans le quartier."},
      {"name":"Shenzhen Bay Park","note":"Marcher au crépuscule","coordinates":[22.5175,113.9446],"image":asset("shenzhen-bay"),"eyebrow":"La baie · Heure bleue","title":"Marcher au bord de la mégapole","description":"La promenade de la baie déplie la ville sur l’horizon. Cyclistes, coureurs et tours se reflètent dans une lumière étonnamment douce.","address":"Binhai Boulevard, Nanshan District","timing":"1 h 30 · au coucher du soleil","tip":"Descendre à Shenzhen Bay Park Station et marcher vers l’ouest."},
    ],
    profile: {
          "population": "≈ 17,8 M",
          "populationNote": "résidents permanents",
          "language": "Mandarin · cantonais",
          "history": {
                "year": "1980",
                "text": "La première zone économique spéciale transforme un territoire côtier en laboratoire urbain."
          },
          "local": {
                "label": "Grand rendez-vous",
                "title": "Universiade",
                "text": "Le vaste centre sportif de Longgang raconte l’ambition architecturale de la ville."
          },
          "food": {
                "label": "Dans la rue",
                "title": "Dongmen Old Street",
                "text": "Huîtres grillées, brochettes et desserts cantonais à picorer après la tombée du jour."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "深圳", "roman": "Shēnzhèn", "syllables": "Shēn·zhèn" },
          "foodMoments": [
                {
                      "title": "Cuisine de rue",
                      "note": "La lumière des comptoirs de Dongmen",
                      "hanzi": "东门小吃",
                      "roman": "Dōngmén xiǎochī",
                      "syllables": "Dōng·mén xiǎo·chī",
                      "image": asset("food-shenzhen-street"),
                      "rotation": "3deg"
                },
                {
                      "title": "Poulet au lait de coco",
                      "note": "La fondue claire des tables de Nanshan",
                      "hanzi": "椰子鸡",
                      "roman": "yēzi jī",
                      "syllables": "yē·zi jī",
                      "rotation": "-2deg"
                },
                {
                      "title": "Huîtres grillées",
                      "note": "Ail, cébette, fin de soirée",
                      "hanzi": "烤生蚝",
                      "roman": "kǎo shēngháo",
                      "syllables": "kǎo shēng·háo",
                      "image": asset("food-shenzhen-oysters"),
                      "rotation": "1.5deg"
                }
          ]
    },
  },
  {
    id: "guilin",
    stay: {"area":"Yangshuo plutôt que Guilin","note":"Dormir au milieu des karsts évite deux transferts par jour."},
    city: "Guilin · Yangshuo",
    subtitle: "La Chine à l’encre",
    region: "sud",
    priority: 2,
    idealDays: 3,
    minDays: 2,
    maxDays: 4,
    coordinates: [25.2345,110.1799],
    gateway: false,
    description: "Descendre la rivière Li entre les pains de sucre, puis explorer à vélo les rizières et le vieux Xingping.",
    tags: ["Rivière Li","Xingping","Vélo"],
    intro: "Le paysage semble avoir été peint avant d'être habité. La rivière Li relie les reliefs, les villages et les matins de brume.",
    ambience: ["Atmosphère","Brumes sur la rivière Li"],
    cuisine: ["À goûter","Nouilles de riz de Guilin"],
    monument: ["À voir","Le vieux Xingping"],
    image: asset("guilin-hero"),
    heroImage: asset("guilin-hero"),
    center: [25.18,110.31],
    cityZoom: 9,
    atmosphere: "mist",
    restaurant: {"name":"Chunji Roast Goose","address":"2 Zhongshan Middle Road, Xiangshan District, Guilin","specialty":"Oie rôtie cantonaise et légumes de saison"},
    pois: [
      {"name":"Gare de Guilin West","note":"Le point d’entrée ferroviaire","coordinates":[25.329,110.273],"image":asset("guilin-gare"),"eyebrow":"Arrivée · Jour 4","title":"Les reliefs apparaissent dès la gare","description":"À l’arrivée, la ville semble posée au pied des pains de sucre. Faire une courte halte à Guilin avant de suivre la rivière vers le sud.","address":"Dingjiang Town, Lingchuan County","timing":"30 min · taxi vers le centre","tip":"Les départs de croisière ne se font pas à la gare : réserver le transfert la veille."},
      {"name":"Colline de la Trompe d’Éléphant","note":"Le symbole de Guilin","coordinates":[25.267,110.296],"image":asset("guilin-elephant"),"eyebrow":"Guilin · Matin calme","title":"Un premier cadre sur la rivière","description":"Ce parc donne une introduction simple au paysage karstique avant la grande descente de la rivière Li.","address":"1 Minzhu Road, Xiangshan District","timing":"1 h · à l’ouverture","tip":"Traverser ensuite vers les ruelles à l’ouest plutôt que de rester sur les quais touristiques."},
      {"name":"Rivière Li","note":"Descendre entre les karsts","coordinates":[25.09,110.43],"image":asset("guilin-liriver"),"eyebrow":"Sur l’eau · Jour 5","title":"La Chine à l’encre devient réelle","description":"La rivière déroule lentement villages, buffles et falaises. Garder du temps sans appareil photo : le paysage change à chaque méandre.","address":"Mopanshan Passenger Wharf, Lingchuan County","timing":"4 h environ · départ matinal","tip":"Choisir une place extérieure et garder une couche légère pour le vent sur le pont."},
      {"name":"Xingping","note":"Le paysage du billet de 20 ¥","coordinates":[24.918,110.524],"image":asset("guilin-xingping"),"eyebrow":"Vieux bourg · Fin d’après-midi","title":"Retrouver le paysage du billet","description":"Xingping vaut surtout pour ses quais, ses chemins et la lumière sur les reliefs. Le bourg ancien se parcourt lentement.","address":"Xingping Ancient Town, Yangshuo County","timing":"2 h · avant le coucher du soleil","tip":"Marcher au-delà du point photo principal pour retrouver des rives plus silencieuses."},
      {"name":"Yangshuo","note":"Routes de campagne à vélo","coordinates":[24.778,110.496],"image":asset("guilin-yangshuo"),"eyebrow":"Campagne · Jour 6","title":"Quitter la route principale","description":"À vélo, de petites routes relient rizières, ponts et villages. C’est ici que le voyage ralentit vraiment.","address":"West Street, Yangshuo County","timing":"Une demi-journée · départ tôt","tip":"Éviter West Street en pleine soirée et privilégier les chemins autour de la rivière Yulong."},
    ],
    profile: {
          "population": "≈ 4,9 M",
          "populationNote": "préfecture de Guilin",
          "language": "Mandarin · dialecte local",
          "history": {
                "year": "214 av. J.-C.",
                "text": "Le canal Lingqu relie deux grands bassins fluviaux et inscrit la région dans les routes impériales."
          },
          "local": {
                "label": "Rythme local",
                "title": "Yangshuo à vélo",
                "text": "Ici, la pratique sportive devient une manière de lire les villages et les reliefs."
          },
          "food": {
                "label": "Petit-déjeuner",
                "title": "Mǐfěn de Guilin",
                "text": "Nouilles de riz, porc croustillant et condiments, à commander dans une échoppe animée."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "桂林 · 阳朔", "roman": "Guìlín · Yángshuò", "syllables": "Guì·lín · Yáng·shuò", "speak": "桂林。阳朔" },
          "foodMoments": [
                {
                      "title": "Mǐfěn de Guilin",
                      "note": "Le bol du petit-déjeuner",
                      "hanzi": "桂林米粉",
                      "roman": "Guìlín mǐfěn",
                      "syllables": "Guì·lín mǐ·fěn",
                      "image": asset("food-guilin-noodles"),
                      "rotation": "2.5deg"
                },
                {
                      "title": "Píjiǔ yú",
                      "note": "Poisson de la Li mijoté à la bière, à Yangshuo",
                      "hanzi": "啤酒鱼",
                      "roman": "píjiǔ yú",
                      "syllables": "pí·jiǔ yú",
                      "image": asset("food-guilin-beerfish"),
                      "rotation": "-2.5deg"
                },
                {
                      "title": "Oie rôtie",
                      "note": "Laque foncée, découpe au couperet",
                      "hanzi": "烧鹅",
                      "roman": "shāo é",
                      "image": asset("food-guilin-goose"),
                      "rotation": "1.5deg"
                }
          ]
    },
  },
  {
    id: "chongqing",
    stay: {"area":"Yuzhong, la péninsule","note":"Tout le centre se fait à pied, à condition d’accepter les escaliers."},
    city: "Chongqing",
    subtitle: "La mégapole en 3D",
    region: "interieur",
    priority: 2,
    idealDays: 3,
    minDays: 2,
    maxDays: 4,
    coordinates: [29.4316,106.9123],
    gateway: false,
    description: "Passer du métro de Liziba aux maisons illuminées de Hongyadong, puis partager un hotpot au bord du Yangtsé.",
    tags: ["Liziba","Hongyadong","Hotpot"],
    intro: "Chongqing refuse le plan horizontal. On y change d'étage sans s'en apercevoir, entre les fleuves, les passerelles et la vapeur du hotpot.",
    ambience: ["Atmosphère","La ville aux cent niveaux"],
    cuisine: ["À goûter","Hotpot de Chongqing"],
    monument: ["À voir","Hongyadong de nuit"],
    image: asset("chongqing-hero"),
    heroImage: asset("chongqing-hero"),
    center: [29.54,106.53],
    cityZoom: 11,
    atmosphere: "steam",
    restaurant: {"name":"Tangbutian Old Hotpot","address":"Minzu Road, Jiefangbei, Yuzhong District","specialty":"Hotpot rouge de Chongqing, bouillon à neuf cases"},
    pois: [
      {"name":"Gare de Chongqing West","note":"Arrivée dans la ville verticale","coordinates":[29.502,106.435],"image":asset("chongqing-gare"),"eyebrow":"Arrivée · Jour 7","title":"Changer immédiatement de niveau","description":"Chongqing West est la première leçon de la ville : distances immenses, relief et circulation verticale. Le taxi est le meilleur sas vers le centre.","address":"168 Fengzhong Road, Shapingba District","timing":"45 min · taxi vers Yuzhong","tip":"Montrer l’adresse en chinois au chauffeur et vérifier le point de dépose sur la carte."},
      {"name":"Liziba","note":"Le métro traverse l’immeuble","coordinates":[29.5521,106.5332],"image":asset("chongqing-liziba"),"eyebrow":"Ligne 2 · Mouvement","title":"Traverser un immeuble en métro","description":"Prendre la ligne 2 avant de rejoindre la plateforme d’observation. Le trajet lui-même raconte mieux la ville que le célèbre point photo.","address":"Liziba Main Street, Yuzhong District","timing":"45 min · hors heure de pointe","tip":"Faire un aller-retour d’une station pour vivre la séquence depuis l’intérieur du train."},
      {"name":"Hongyadong","note":"À la tombée du jour","coordinates":[29.5627,106.579],"image":asset("chongqing-hongyadong"),"eyebrow":"Yuzhong · Nuit","title":"La ville s’allume par strates","description":"Les terrasses de Hongyadong s’éclairent d’un coup à la tombée du jour, mais la meilleure vue se trouve de l’autre côté de la rue et depuis le pont Qiansimen.","address":"88 Jiabin Road, Yuzhong District","timing":"1 h 30 · de 18 h 30 à 20 h","tip":"Arriver avant l’éclairage complet pour voir la ville changer progressivement."},
      {"name":"Jiefangbei","note":"Le cœur piéton","coordinates":[29.5571,106.577],"image":asset("chongqing-jiefangbei"),"eyebrow":"Centre · Fin de soirée","title":"Suivre la vapeur du hotpot","description":"Autour du monument de la Libération, les rues piétonnes mènent aux tables de hotpot et aux passages sur plusieurs niveaux.","address":"Minquan Road, Yuzhong District","timing":"2 h · après 20 h","tip":"Commander un bouillon partagé moitié épicé, moitié clair si c’est votre premier hotpot local."},
      {"name":"Chaotianmen","note":"La rencontre des deux fleuves","coordinates":[29.57,106.588],"image":asset("chongqing-chaotianmen"),"eyebrow":"Confluence · Matin","title":"Regarder les deux fleuves se rejoindre","description":"Au bout de la péninsule, le Yangtsé et le Jialing dessinent la géographie qui explique toute la ville.","address":"8 Jiesheng Street, Yuzhong District","timing":"1 h · tôt le matin","tip":"Monter ensuite vers le vieux quartier par les escaliers plutôt que par la route principale."},
    ],
    profile: {
          "population": "≈ 31,9 M",
          "populationNote": "municipalité entière",
          "language": "Mandarin du Sichuan",
          "history": {
                "year": "1997",
                "text": "Chongqing devient une municipalité autonome et accélère son développement le long du Yangtsé."
          },
          "local": {
                "label": "Le brouillard",
                "title": "Une capitale dans les nuages",
                "text": "Nichée dans une cuvette au confluent du Yangtsé et du Jialing, Chongqing reste enveloppée de brume une bonne partie de l’année — un brouillard qui servait aussi de bouclier naturel à la capitale de guerre chinoise pendant la Seconde Guerre mondiale."
          },
          "food": {
                "label": "Dans la rue",
                "title": "Xiǎomiàn",
                "text": "Un bol de nouilles pimentées au petit matin, plus quotidien encore que le hotpot."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "重庆", "roman": "Chóngqìng", "syllables": "Chóng·qìng" },
          "foodMoments": [
                {
                      "title": "Xiǎomiàn",
                      "note": "Nouilles pimentées du matin",
                      "hanzi": "重庆小面",
                      "roman": "Chóngqìng xiǎomiàn",
                      "syllables": "Chóng·qìng xiǎo·miàn",
                      "image": asset("food-chongqing-noodles"),
                      "rotation": "-2.5deg"
                },
                {
                      "title": "Hotpot à neuf cases",
                      "note": "Bouillon rouge au suif de bœuf, au bord du Yangtsé",
                      "hanzi": "九宫格火锅",
                      "roman": "jiǔgōnggé huǒguō",
                      "syllables": "jiǔ·gōng·gé huǒ·guō",
                      "image": asset("food-chongqing-hotpot"),
                      "rotation": "2deg"
                },
                {
                      "title": "Suān là fěn",
                      "note": "Nouilles de patate douce, aigres et brûlantes",
                      "hanzi": "酸辣粉",
                      "roman": "suānlàfěn",
                      "syllables": "suān·là·fěn",
                      "rotation": "-1.5deg"
                }
          ]
    },
  },
  {
    id: "xian",
    stay: {"area":"Dans l’enceinte des remparts","note":"Le centre historique se parcourt à pied depuis la Tour de la Cloche."},
    city: "Xi’an",
    subtitle: "Le grand livre d’histoire",
    region: "interieur",
    priority: 1,
    idealDays: 4,
    minDays: 3,
    maxDays: 5,
    coordinates: [34.3416,108.9398],
    gateway: false,
    description: "Rencontrer l’armée de terre cuite, pédaler sur les remparts et goûter aux parfums du quartier musulman.",
    tags: ["Terre cuite","Remparts","Street-food"],
    intro: "À Xi'an, l'histoire ne reste pas derrière une vitrine. Elle dessine encore les remparts, les rues et le parfum des échoppes du soir.",
    ambience: ["Atmosphère","Les remparts au matin"],
    cuisine: ["À goûter","Nouilles biang biang"],
    monument: ["À voir","L'armée de terre cuite"],
    image: asset("xian-hero"),
    heroImage: asset("xian-hero"),
    center: [34.3,108.99],
    cityZoom: 10,
    atmosphere: "dust",
    restaurant: {"name":"Xi’an Restaurant · Datang Everbright City","address":"Xinlehui Inner Street, Yanta District","specialty":"Cuisine du Shaanxi, roujiamo et nouilles biang biang"},
    pois: [
      {"name":"Gare de Xi’an North","note":"Arrivée du GaoTie","coordinates":[34.376,108.941],"image":asset("xian-gare"),"eyebrow":"Arrivée · Jour 10","title":"Entrer dans l’ancienne capitale","description":"Le terminus nord est contemporain, mais la ligne de métro mène directement à la ville historique et à son tracé parfaitement géométrique.","address":"Yuanshuo Road, Weiyang District","timing":"35 min · métro ligne 2","tip":"Prendre un hébergement dans l’enceinte des remparts pour parcourir le centre à pied."},
      {"name":"Tour de la Cloche","note":"Le centre de la ville","coordinates":[34.261,108.943],"image":asset("xian-belltower"),"eyebrow":"Axe central · Heure bleue","title":"La ville rayonne depuis la cloche","description":"Au croisement des quatre grandes avenues, la tour donne une lecture instantanée du plan de Xi’an et de son échelle.","address":"Intersection of the four main streets, Beilin District","timing":"1 h · juste après le coucher du soleil","tip":"La vue la plus graphique se prend depuis les passages souterrains autour du rond-point."},
      {"name":"Quartier musulman","note":"Street-food au crépuscule","coordinates":[34.268,108.94],"image":asset("xian-quarter"),"eyebrow":"Beiyuanmen · À table","title":"Manger au rythme des échoppes","description":"Brochettes, pains au sésame, grenades pressées et nouilles : avancer par petites portions plutôt que choisir un seul repas.","address":"Beiyuanmen Street, Lianhu District","timing":"2 h · à partir de 18 h","tip":"Quitter l’artère principale pour les ruelles autour de Dapiyuan, plus vivantes et moins mises en scène."},
      {"name":"Rempart sud","note":"À parcourir à vélo","coordinates":[34.249,108.943],"image":asset("xian-wall"),"eyebrow":"Muraille · Matin","title":"Faire le tour de la ville ancienne","description":"La boucle complète mesure près de quatorze kilomètres. À vélo, les portes, tours et quartiers se succèdent comme un travelling.","address":"Yongning Gate, 2 South Street, Beilin District","timing":"2 à 3 h · dès l’ouverture","tip":"Partir de la porte Sud dans le sens inverse des aiguilles d’une montre pour une lumière plus douce."},
      {"name":"Armée de terre cuite","note":"Le grand détour historique","coordinates":[34.3853,109.273],"image":asset("xian-warriors"),"eyebrow":"Lintong · Jour 12","title":"Face à une foule immobile","description":"Les trois fosses demandent du temps. Commencer par les espaces secondaires avant de terminer par la fosse n° 1, la plus monumentale.","address":"Qinling North Road, Lintong District","timing":"Une demi-journée · départ avant 8 h","tip":"Réserver l’entrée à l’avance et prévoir environ une heure de route depuis le centre."},
    ],
    profile: {
          "population": "≈ 13,2 M",
          "populationNote": "municipalité de Xi’an",
          "language": "Mandarin · parler du Shaanxi",
          "history": {
                "year": "202 av. J.-C.",
                "text": "Sous le nom de Chang’an, la ville devient une capitale impériale et un départ de la Route de la Soie."
          },
          "local": {
                "label": "Aujourd’hui",
                "title": "La Silicon Valley aérospatiale chinoise",
                "text": "Berceau de l’industrie spatiale et des semi-conducteurs, Xi’an concentre aujourd’hui plus de centres de recherche que toute autre ville du pays après Pékin et Shanghai — un contraste total avec son image de capitale impériale figée dans le temps."
          },
          "food": {
                "label": "Dans la rue",
                "title": "Ròujiāmó",
                "text": "Pain plat croustillant garni de viande braisée, idéal autour de Dapiyuan."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "西安", "roman": "Xī'ān", "syllables": "Xī·ān" },
          "foodMoments": [
                {
                      "title": "Brochettes d’agneau",
                      "note": "Fumée et cumin dans les ruelles",
                      "hanzi": "羊肉串",
                      "roman": "yángròu chuàn",
                      "syllables": "yáng·ròu chuàn",
                      "image": asset("food-xian-skewers"),
                      "rotation": "3.5deg"
                },
                {
                      "title": "Ròujiāmó",
                      "note": "Pain plat croustillant, viande braisée",
                      "hanzi": "肉夹馍",
                      "roman": "ròujiāmó",
                      "syllables": "ròu·jiā·mó",
                      "image": asset("food-xian-roujiamo"),
                      "rotation": "-2deg"
                },
                {
                      "title": "Biángbiáng miàn",
                      "note": "Nouilles larges, huile de piment brûlante",
                      "hanzi": "biángbiáng 面",
                      "roman": "biángbiáng miàn",
                      "syllables": "biáng·biáng miàn",
                      "speak": null,
                      "image": asset("food-xian-biangbiang"),
                      "rotation": "1.5deg"
                }
          ]
    },
  },
  {
    id: "shanghai",
    stay: {"area":"Ancienne concession française","note":"Platanes, petites rues et métro direct vers le Bund."},
    city: "Shanghai",
    subtitle: "La rive et sa réplique",
    region: "delta-yangtse",
    priority: 1,
    idealDays: 3,
    minDays: 2,
    maxDays: 4,
    coordinates: [31.2304,121.4737],
    gateway: true,
    description: "Longer le Bund à l’heure bleue, traverser vers Lujiazui puis marcher sous les platanes de l’ancienne concession.",
    tags: ["Le Bund","Lujiazui","Concession française"],
    intro: "Shanghai se regarde depuis l'autre rive. Le Bund garde la mémoire pendant que Pudong fabrique déjà la silhouette suivante.",
    ambience: ["Atmosphère","Le Bund à l'heure bleue"],
    cuisine: ["À goûter","Xiaolongbao fumants"],
    monument: ["Architecture","Concession française"],
    image: asset("shanghai-hero"),
    heroImage: asset("shanghai-hero"),
    center: [31.226,121.43],
    cityZoom: 11,
    atmosphere: "reflection",
    restaurant: null,
    pois: [
      {"name":"Gare de Shanghai Hongqiao","note":"Le grand point d’entrée ferroviaire","coordinates":[31.194,121.327]},
      {"name":"Le Bund","note":"Une rive, un siècle","coordinates":[31.2401,121.4905]},
      {"name":"Lujiazui","note":"Traverser vers le futur","coordinates":[31.2397,121.4998]},
      {"name":"Concession française","note":"Marcher sous les platanes","coordinates":[31.208,121.46]},
    ],
    profile: {
          "population": "≈ 24,8 M",
          "populationNote": "résidents permanents",
          "language": "Mandarin · shanghaïen",
          "history": {
                "year": "1843",
                "text": "L’ouverture du port international déclenche la métamorphose urbaine visible autour du Bund."
          },
          "local": {
                "label": "Vitesse",
                "title": "Le train le plus rapide du monde",
                "text": "Reliant l’aéroport de Pudong au centre-ville en huit minutes, le Transrapid shanghaïen file à 431 km/h par lévitation magnétique — la ligne commerciale régulière la plus rapide de la planète."
          },
          "food": {
                "label": "Petit-déjeuner",
                "title": "Shēngjiān mántou",
                "text": "Brioches poêlées, croustillantes dessous et pleines de bouillon à l’intérieur."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "上海", "roman": "Shànghǎi", "syllables": "Shàng·hǎi" },
          "foodMoments": [
                {
                      "title": "Shēngjiān",
                      "note": "Brioches poêlées, fond croustillant",
                      "hanzi": "生煎",
                      "roman": "shēngjiān",
                      "syllables": "shēng·jiān",
                      "image": asset("food-shanghai-dumplings"),
                      "rotation": "-3deg"
                },
                {
                      "title": "Xiǎolóngbāo",
                      "note": "Le bouillon enfermé dans la pâte",
                      "hanzi": "小笼包",
                      "roman": "xiǎolóngbāo",
                      "syllables": "xiǎo·lóng·bāo",
                      "rotation": "2.5deg"
                },
                {
                      "title": "Cōng yóu bàn miàn",
                      "note": "Nouilles à l’huile de cébette",
                      "hanzi": "葱油拌面",
                      "roman": "cōngyóu bànmiàn",
                      "syllables": "cōng·yóu bàn·miàn",
                      "rotation": "-1.5deg"
                }
          ]
    },
  },
  {
    id: "suzhou",
    stay: {"area":"Autour de Pingjiang Lu","note":"Les canaux au réveil, avant les groupes de la mi-journée."},
    city: "Suzhou",
    subtitle: "Les jardins et l’eau",
    region: "delta-yangtse",
    priority: 3,
    idealDays: 2,
    minDays: 1,
    maxDays: 3,
    coordinates: [31.2989,120.5853],
    gateway: false,
    description: "Composer sa journée entre jardins clos, canaux et ruelles blanches de Pingjiang.",
    tags: ["Jardins","Canaux","Pingjiang Lu"],
    intro: "Suzhou ralentit le voyage. Les murs blancs cadrent les jardins, les canaux étirent les rues et chaque ouverture compose un paysage.",
    ambience: ["Atmosphère","Canaux au lever du jour"],
    cuisine: ["À goûter","Poisson mandarin"],
    monument: ["À voir","Jardin de l'Humble Administrateur"],
    image: asset("suzhou-hero"),
    heroImage: asset("suzhou-hero"),
    center: [31.31,120.61],
    cityZoom: 12,
    atmosphere: "water",
    restaurant: null,
    pois: [
      {"name":"Gare de Suzhou","note":"Arrivée au bord des canaux","coordinates":[31.332,120.606]},
      {"name":"Jardin de l'Humble Administrateur","note":"Le paysage composé","coordinates":[31.3242,120.625]},
      {"name":"Pingjiang Lu","note":"Suivre le canal","coordinates":[31.311,120.629]},
      {"name":"Musée de Suzhou","note":"Tradition et géométrie","coordinates":[31.323,120.623]},
      {"name":"Shantang Street","note":"À l'heure des lanternes","coordinates":[31.316,120.596]},
    ],
    profile: {
          "population": "≈ 13 M",
          "populationNote": "municipalité de Suzhou",
          "language": "Mandarin · dialecte de Suzhou",
          "history": {
                "year": "514 av. J.-C.",
                "text": "La capitale du royaume de Wu fixe un plan de canaux dont la ville conserve encore la trace."
          },
          "local": {
                "label": "Né ici",
                "title": "Opéra Kunqu",
                "text": "Une forme théâtrale née dans la région, faite de gestes précis et de chant très codifié."
          },
          "food": {
                "label": "Au comptoir",
                "title": "Nouilles de Suzhou",
                "text": "Bouillon clair, garnitures de saison et service matinal près de Shantang Street."
          },
          "speech": { "lang": "zh-CN", "label": "mandarin", "hanzi": "苏州", "roman": "Sūzhōu", "syllables": "Sū·zhōu" },
          "foodMoments": [
                {
                      "title": "Nouilles de Suzhou",
                      "note": "Bouillon clair et garniture de saison",
                      "hanzi": "苏式汤面",
                      "roman": "Sūshì tāngmiàn",
                      "syllables": "Sū·shì tāng·miàn",
                      "image": asset("food-suzhou-noodles"),
                      "rotation": "2.5deg"
                },
                {
                      "title": "Poisson mandarin",
                      "note": "Sucré-acide, taillé en losanges",
                      "hanzi": "松鼠鳜鱼",
                      "roman": "sōngshǔ guìyú",
                      "syllables": "sōng·shǔ guì·yú",
                      "rotation": "-2deg"
                },
                {
                      "title": "Gâteau à l’osmanthe",
                      "note": "Sucré de fin de marche, plié dans un papier",
                      "hanzi": "桂花糕",
                      "roman": "guìhuā gāo",
                      "syllables": "guì·huā gāo",
                      "rotation": "1.5deg"
                }
          ]
    },
  },
];

export default {
  id: "chine",
  country: "Chine",
  countryId: "156",
  seal: "中",
  demonym: "chinoise",
  tagline: "Le pays se traverse en train à grande vitesse, du delta subtropical aux capitales impériales.",
  center: [105, 34],
  transport: { label: "GaoTie", verb: "Train à grande vitesse", speed: 300, flightThreshold: 2200 },
  regions: [
    { id: "sud", name: "Le Sud et les karsts" },
    { id: "interieur", name: "L’intérieur et le Yangtsé" },
    { id: "delta-yangtse", name: "Le delta du Yangtsé" },
  ],
  links: {
    "hong-kong>shenzhen": { duration: "14 min", label: "West Kowloon Express", model: "Fuxing CR400AF-A", speed: "350 km/h" },
    "shenzhen>guilin": { duration: "3 h 15", label: "GaoTie grande vitesse", model: "Fuxing CR400AF", speed: "350 km/h" },
    "guilin>chongqing": { duration: "4 h 30", label: "GaoTie à travers les karsts", model: "Hexie CRH380A", speed: "300 km/h" },
    "chongqing>xian": { duration: "5 h", label: "GaoTie vers le nord", model: "Fuxing CR400BF", speed: "350 km/h" },
    "shanghai>suzhou": { duration: "30 min", label: "GaoTie depuis Hongqiao", model: "Fuxing CR400BF", speed: "350 km/h" },
    "xian>shanghai": { duration: "6 h", label: "GaoTie vers le delta", model: "Fuxing CR400BF", speed: "350 km/h" },
    "hong-kong>guilin": { duration: "3 h 30", label: "GaoTie vers les karsts", model: "Fuxing CR400AF", speed: "350 km/h" },
  },
  cities,
};
