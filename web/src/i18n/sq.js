/** Fjalori shqip (Kosovë). I njëjti grup çelësash si en.js (kontrollohet në dev nga src/i18n/check.js). */
const sq = {
  meta: {
    siteName: 'AUTO MK',
    defaultTitle: 'AUTO MK · Sallon veturash luksoze',
    defaultDescription: 'AUTO MK: vetura premium dhe luksoze të përzgjedhura me kujdes, të kontrolluara dhe gati për ty. Shiko stokun, ofertat dhe Sallën e Ikonave.',
    titleSuffix: ' · AUTO MK',
    home: { title: 'AUTO MK · Sallon veturash luksoze', description: 'Vetura premium të përzgjedhura me kujdes, të kontrolluara dhe gati për ty. Shiko stokun e AUTO MK, ofertat, financimin dhe ndërrimin e veturës.' },
    vehicles: { title: 'Veturat në stok', description: 'Të gjitha veturat që i kemi në stok tani te AUTO MK: filtro sipas markës, modelit, çmimit, vitit, kilometrave, karburantit dhe karrocerisë.' },
    saved: { title: 'Veturat e ruajtura', description: 'Veturat që i ke ruajtur te AUTO MK.' },
    brands: { title: 'Markat', description: 'Nga Alfa Romeo te Volkswagen: markat te AUTO MK, me numrin e veturave në stok në kohë reale.' },
    hall: { title: 'Salla e Ikonave', description: 'Vetura që e gjetën pronarin e ri përmes AUTO MK.' },
    offers: { title: 'Ofertat aktuale', description: 'Ofertat aktuale te AUTO MK: vetura të zgjedhura me çmim special, për kohë të kufizuar.' },
    about: { title: 'Rreth nesh', description: 'Kush jemi te AUTO MK: vetura premium të zgjedhura me kujdes, këshilla të sinqerta dhe shërbim personal.' },
    contact: { title: 'Kontakti', description: 'Na thirr, na shkruaj në WhatsApp ose eja në sallonin e AUTO MK. Orari dhe udhëzimet si të vish.' },
    car: { description: '{title}: {specs}. {price}. Shiko fotot dhe detajet te AUTO MK.' },
    notFound: { title: 'Faqja nuk u gjet', description: 'Kjo faqe nuk ekziston te AUTO MK.' }
  },

  common: {
    skipToContent: 'Kalo te përmbajtja',
    close: 'Mbyll',
    cancel: 'Anulo',
    back: 'Prapa',
    next: 'Vazhdo',
    retry: 'Provo përsëri',
    loading: 'Duke u ngarkuar…',
    clearAll: 'Pastro të gjitha',
    seeMore: 'Shiko më shumë →',
    askForPrice: 'Çmimi me kërkesë',
    askForPriceUpper: 'ÇMIMI ME KËRKESË',
    onRequest: 'ME KËRKESË',
    onRequestNote: 'çmimin e bisedojmë personalisht',
    code: 'Kodi {code}',
    ps: '{hp} PS',
    was: 'Më parë {price}',
    dash: '—',
    newTab: '(hapet në skedë të re)',
    loadError: 'Nuk arritëm ta ngarkojmë tani.',
    loadErrorHint: 'Kontrollo lidhjen me internet dhe provo përsëri.',
    vehicles: { one: '{n} veturë', other: '{n} vetura' },
    photos: { one: '{n} foto', other: '{n} foto' },
    months: { one: '{n} muaj', other: '{n} muaj' },
    years: { one: '{n} vit', other: '{n} vjet' },
    days: { one: '{n} ditë', other: '{n} ditë' }
  },

  nav: {
    home: 'Ballina',
    vehicles: 'Veturat',
    hall: 'Salla e Ikonave',
    brands: 'Markat',
    offers: 'Ofertat',
    about: 'Rreth nesh',
    contact: 'Kontakti',
    saved: 'Të ruajturat',
    savedCount: 'Të ruajturat ({n})',
    menu: 'Menyja',
    openMenu: 'Hap menynë',
    closeMenu: 'Mbyll menynë',
    mainNav: 'Navigimi kryesor',
    quickNav: 'Navigimi i shpejtë',
    whatsapp: 'WhatsApp',
    whatsappLabel: 'Na shkruaj në WhatsApp',
    language: 'Gjuha',
    switchLanguage: 'Ndrysho gjuhën: shqip ose anglisht',
    logoHome: 'AUTO MK — ballina',
    instagram: 'Instagram',
    facebook: 'Facebook',
    tiktok: 'TikTok'
  },

  intro: {
    label: 'Hyrja e AUTO MK',
    skip: 'Kalo hyrjen',
    skipBoth: 'Kalo · Skip',
    mute: 'Fike zërin',
    unmute: 'Ndize zërin',
    muteBoth: 'Pa zë · Mute',
    unmuteBoth: 'Me zë · Sound on'
  },

  gate: {
    prompt: 'Zgjidh gjuhën · Choose your language',
    groupLabel: 'Gjuha · Language',
    sq: 'Shqip',
    sqSub: 'Vazhdo në shqip',
    en: 'English',
    enSub: 'Continue in English'
  },

  hero: {
    eyebrow: 'SALLON VETURASH LUKSOZE',
    line1: 'Fuqi që shihet.',
    line2: 'Luks që ndihet.',
    sub: 'Vetura premium të përzgjedhura me kujdes, të kontrolluara dhe gati për ty.',
    ctaInventory: 'Shiko veturat',
    ctaContact: 'Na kontakto',
    scroll: 'Lëviz',
    statsLabel: 'AUTO MK në shifra',
    statBrands: 'Marka',
    statCars: 'Vetura në stok',
    statSold: 'Vetura të shitura'
  },

  search: {
    eyebrow: 'MIRË SE VJEN NË SALLON',
    title: 'Cilën po kërkon?',
    label: 'Kërko në stok',
    placeholder: 'Kërko mes {count} veturave: {models}…',
    placeholderEmpty: 'Kërko sipas markës, modelit ose kodit',
    submit: 'Kërko',
    browseAll: 'Shiko krejt stokun',
    currentOffers: 'Ofertat aktuale',
    visitHall: 'Vizito Sallën e Ikonave',
    topBrands: 'Markat kryesore në stok',
    cantFind: 'Nuk e gjen? Na trego çka po kërkon',
    suggestions: 'Sugjerime',
    brandSuggestion: '{brand} · {count}',
    searchAll: 'Kërko “{q}” në të gjitha veturat',
    resultsAvailable: { one: '{n} sugjerim në dispozicion', other: '{n} sugjerime në dispozicion' }
  },

  lead: {
    name: 'Emri yt',
    phone: 'Numri i telefonit',
    phoneHint: 'p.sh. 04x xxx xxx ose +383 4x xxx xxx',
    email: 'E-mail (opsionale)',
    notes: 'Mesazhi (opsional)',
    wish: 'Çka po kërkon?',
    wishPlaceholder: 'Marka, modeli, buxheti, viti, ngjyra…',
    car: 'Vetura (opsionale)',
    anyCar: 'Pa veturë të caktuar',
    date: 'Data që të përshtatet',
    whatsappOptIn: 'Mund të më kontaktoni në WhatsApp',
    submit: 'Dërgo',
    sending: 'Duke u dërguar…',
    success: 'Faleminderit! Do të të kontaktojmë shumë shpejt.',
    error: 'Dërgimi dështoi. Provo përsëri ose na shkruaj në WhatsApp.',
    errName: 'Shkruaje emrin tënd.',
    errPhone: 'Shkruaje një numër telefoni të vlefshëm.',
    errWish: 'Na trego çka po kërkon.',
    errDate: 'Zgjidh një datë nga sot e tutje.',
    searchTitle: 'Na trego çka po kërkon',
    searchIntro: 'Përshkruaje veturën që po kërkon dhe ne e gjejmë për ty.',
    notifyTitle: 'Më njofto kur të vijë',
    notifyMatchTitle: 'Më njofto kur të vijë një veturë e tillë',
    notifyIntro: 'Lëre numrin dhe të njoftojmë të parin.',
    notifySubmit: 'Më njofto',
    askTitle: 'Pyet për këtë veturë',
    askIntro: 'Lëre numrin dhe të thirrim për {title}.',
    viewingTitle: 'Rezervo një vizitë',
    viewingIntro: 'Zgjidh ditën dhe orën ta konfirmojmë me telefon.'
  },

  offers: {
    eyebrow: 'OFERTAT AKTUALE',
    title: 'Ofertat aktuale',
    sub: 'Vetura të zgjedhura me çmim special, për kohë të kufizuar.',
    until: 'Deri më {date}',
    limited: 'Për kohë të kufizuar',
    endsToday: 'Përfundon sot',
    endsIn: { one: 'Përfundon pas {n} dite', other: 'Përfundon pas {n} ditësh' },
    youSave: 'Kursen {amount}',
    banner: { one: '{n} veturë është në ofertë tani', other: '{n} vetura janë në ofertë tani' },
    seeOffers: 'Shiko ofertat',
    showOnlyOffers: 'Shfaq vetëm ofertat',
    empty: 'Për momentin nuk ka oferta. Kthehu së shpejti.',
    viewAll: 'Të gjitha ofertat'
  },

  featured: {
    eyebrow: 'TË VEÇUARAT E JAVËS',
    title: 'Të veçuarat e javës',
    viewAll: 'Shiko të gjitha veturat'
  },

  brandWall: {
    eyebrow: 'MARKAT',
    title: 'Markat në sallonin tonë',
    viewAll: 'Të gjitha markat'
  },

  hallRail: {
    eyebrow: 'SALLA E IKONAVE',
    title: 'Salla e Ikonave',
    sub: 'Disa nga veturat që e gjetën pronarin e ri përmes nesh.',
    soldBy: 'SHITUR NGA AUTO MK',
    viewAll: 'Vizito Sallën e Ikonave'
  },

  rail: {
    prev: 'Lëviz majtas',
    next: 'Lëviz djathtas'
  },

  teasers: {
    eyebrow: 'FINANCIMI DHE NDËRRIMI',
    financeTitle: 'Financoje si të përshtatet',
    financeText: 'Zgjidh kaparin dhe afatin, e menjëherë e sheh këstin mujor.',
    financeCta: 'Hap kalkulatorin e kredisë',
    tradeTitle: 'Ndërro veturën tënde',
    tradeText: 'Përgjigju në disa pyetje dhe merr vlerën orientuese të veturës për më pak se një minutë.',
    tradeCta: 'Vlerëso veturën time'
  },

  why: {
    eyebrow: 'PSE AUTO MK',
    title: 'Vetura të zgjedhura ashtu si do t’i zgjidhje vetë',
    inspectedTitle: 'Të kontrolluara dhe të verifikuara',
    inspectedText: 'Çdo veturë kontrollohet para se të vijë në sallon, dhe të tregojmë gjithçka që dimë për të.',
    pricingTitle: 'Çmime të qarta',
    pricingText: 'Çmimi që e sheh është çmimi që e bisedojmë. Kur çmimi është me kërkesë, ta shpjegojmë personalisht.',
    personalTitle: 'Shërbim personal',
    personalText: 'Një bisedë, një person kontakti: nga mesazhi i parë deri te dorëzimi i çelësave.',
    financeTitle: 'Financim dhe ndërrim',
    financeText: 'Të ndihmojmë me financimin dhe e marrim veturën tënde si pjesë të marrëveshjes.',
    statsLabel: 'AUTO MK në shifra'
  },

  contactCta: {
    eyebrow: 'NA VIZITO',
    title: 'Eja shihi nga afër',
    text: 'Na shkruaj në WhatsApp, na thirr ose eja në sallon. Me kënaqësi të i tregojmë.',
    whatsapp: 'Shkruaj në WhatsApp',
    call: 'Na thirr',
    directions: 'Si të vish',
    contactPage: 'Të gjitha kontaktet'
  },

  footer: {
    tagline: 'Vetura premium të përzgjedhura me kujdes, të kontrolluara dhe gati për ty.',
    explore: 'Eksploro',
    contact: 'Kontakti',
    hours: 'Orari',
    follow: 'Na ndiq',
    sound: 'Zëri i hyrjes',
    rights: '© {year} Auto MK. Të gjitha të drejtat e rezervuara.'
  },

  vehicles: {
    eyebrow: 'VETURAT',
    title: 'Çdo veturë që e kemi në stok tani',
    savedEyebrow: 'TË RUAJTURAT',
    savedTitle: 'Veturat që i ke ruajtur',
    savedEmpty: 'Ende nuk ke ruajtur asnjë veturë. Prek zemrën te një veturë për ta mbajtur këtu.',
    savedBrowse: 'Shiko stokun',
    searchLabel: 'Kërko në stok',
    searchPlaceholder: 'Marka, modeli ose kodi',
    brand: 'Marka',
    allBrands: 'Të gjitha markat',
    model: 'Modeli',
    allModels: 'Të gjitha modelet',
    chooseBrandFirst: 'Zgjidh fillimisht markën',
    sort: 'Rendit sipas',
    sortLatest: 'Të ardhurat e fundit',
    sortPriceAsc: 'Çmimi ↑',
    sortPriceDesc: 'Çmimi ↓',
    sortYearDesc: 'Viti ↓',
    sortYearAsc: 'Viti ↑',
    sortKmAsc: 'Km ↑',
    sortHpDesc: 'Fuqia ↓',
    brandStrip: 'Filtro sipas markës',
    filters: 'Filtrat',
    filtersCount: 'Filtrat ({n})',
    filtersTitle: 'Filtro stokun',
    closeFilters: 'Mbyll filtrat',
    price: 'Çmimi',
    priceMin: 'Çmimi minimal',
    priceMax: 'Çmimi maksimal',
    onlyWithPrice: 'Vetëm me çmim',
    onlyOffers: 'Vetëm ofertat',
    year: 'Viti',
    yearFrom: 'Nga viti',
    yearTo: 'Deri në vitin',
    mileage: 'Kilometrat',
    kmMin: 'Kilometrat minimale',
    kmMax: 'Kilometrat maksimale',
    fuel: 'Karburanti',
    body: 'Karroceria',
    transmission: 'Transmisioni',
    any: 'Çfarëdo',
    showCars: { one: 'Shfaq {n} veturë', other: 'Shfaq {n} vetura' },
    resultCount: { one: '{n} veturë', other: '{n} vetura' },
    activeFilters: 'Filtrat aktivë',
    removeFilter: 'Hiqe filtrin: {label}',
    chipSearch: '“{q}”',
    chipPrice: '{min} – {max}',
    chipPriceMin: 'Nga {min}',
    chipPriceMax: 'Deri në {max}',
    chipYear: '{from} – {to}',
    chipYearFrom: 'Nga {from}',
    chipYearTo: 'Deri në {to}',
    chipKm: '{min} – {max}',
    chipKmMin: 'Nga {min}',
    chipKmMax: 'Deri në {max}',
    chipSaved: 'Veturat e ruajtura',
    loadMore: 'Shfaq më shumë',
    shownOf: 'Po shfaqen {shown} nga {total}',
    emptyTitle: 'Ende asnjë përputhje e saktë',
    emptyText: 'I lirësuam filtrat hap pas hapi. Këto janë veturat më të afërta.',
    emptyNone: 'Për momentin asgjë në stok nuk përputhet, por vetura të reja vijnë çdo javë.',
    closest: 'Më të afërtat',
    withoutFilter: 'Pa “{label}”',
    removeSuggestion: 'Provo ta heqësh një filtër:'
  },

  card: {
    more: 'Më shumë opsione për {title}',
    sheetTitle: '{title}',
    save: 'Ruaje te të preferuarat',
    unsave: 'Hiqe nga të preferuarat',
    compare: 'Krahaso',
    uncompare: 'Hiqe nga krahasimi',
    share: 'Shpërndaje',
    askWhatsApp: 'Pyet në WhatsApp',
    askAbout: 'Pyet për këtë veturë',
    seeMore: 'Shiko më shumë →',
    open: 'Hap {title}',
    badgeReserved: 'E REZERVUAR',
    badgeArriving: 'Vjen në {month}',
    badgeArrivingSoon: 'VJEN SË SHPEJTI',
    badgeOffer: 'OFERTË',
    badgeNew: 'E RE',
    badgeNewArrival: 'E ARDHUR SË FUNDI',
    badgeSold: 'E SHITUR'
  },

  carousel: {
    label: 'Fotot e {title}',
    slide: 'Foto {i} nga {n}',
    prev: 'Foto e mëparshme',
    next: 'Foto e radhës',
    counter: '{i} / {n}',
    noPhoto: 'Fotot vijnë së shpejti',
    alt: '{title}, foto {i} nga {n}'
  },

  favs: {
    added: 'U ruajt te të preferuarat',
    removed: 'U hoq nga të preferuarat'
  },

  compare: {
    title: 'Krahaso veturat',
    tray: { one: '{n} nga 3 vetura të zgjedhura', other: '{n} nga 3 vetura të zgjedhura' },
    open: 'Krahaso',
    clear: 'Pastro',
    remove: 'Hiqe {title}',
    max: 'Mund të krahasosh deri në 3 vetura. Hiqe njërën fillimisht.',
    added: 'U shtua në krahasim',
    removed: 'U hoq nga krahasimi',
    needTwo: 'Shto edhe një veturë për ta krahasuar.',
    feature: 'Karakteristika'
  },

  share: {
    text: 'Shiko {title} te Auto MK',
    copied: 'Linku u kopjua',
    copyFailed: 'Linku nuk u kopjua'
  },

  detail: {
    breadcrumb: 'Shtegu i faqes',
    gallery: 'Galeria e fotove',
    openPhoto: 'Hape foton {i} nga {n} në ekran të plotë',
    morePhotos: { one: '+{n} foto', other: '+{n} foto' },
    specs: 'Specifikimet',
    description: 'Përshkrimi',
    equipment: 'Pajisjet',
    similar: 'Vetura të ngjashme',
    whatsapp: 'Shkruaj në WhatsApp',
    viber: 'Viber',
    call: 'Thirr',
    save: 'Ruaje',
    saved: 'E ruajtur',
    share: 'Shpërndaje',
    compare: 'Krahaso',
    financeTeaser: 'Financoje — {pct}% · {years} →',
    priceLabel: 'Çmimi',
    offerLabel: 'Çmimi në ofertë',
    reservedNotice: 'Kjo veturë është e rezervuar për momentin.',
    askAvailability: 'Pyet nëse është e lirë',
    arrivingNotice: 'Vjen në {month}. Bëhu i pari që e sheh.',
    arrivingSoonNotice: 'Vjen së shpejti. Bëhu i pari që e sheh.',
    soldNotice: 'Kjo veturë është shitur.',
    soldLabel: 'E SHITUR',
    findSimilar: 'Gjej një veturë të ngjashme',
    notFoundTitle: 'Kjo veturë nuk është më këtu',
    notFoundText: 'Mund të jetë shitur ose hequr. Shumë të tjera të presin në stok.',
    backToStock: 'Kthehu te stoku',
    tradeTitle: 'Ke veturë për ta ndërruar?',
    tradeText: 'Merr vlerën orientuese për më pak se një minutë.',
    tradeCta: 'Vlerëso veturën time',
    contactTitle: 'Të intereson?',
    year: 'Viti',
    km: 'Kilometrat',
    engine: 'Motori',
    power: 'Fuqia',
    fuel: 'Karburanti',
    transmission: 'Transmisioni',
    body: 'Karroceria',
    drivetrain: 'Tërheqja',
    colour: 'Ngjyra',
    code: 'Kodi',
    acceleration: '0–100 km/h',
    topSpeed: 'Shpejtësia maksimale'
  },

  lightbox: {
    label: 'Shikuesi i fotove: {title}',
    close: 'Mbyll shikuesin e fotove'
  },

  finance: {
    title: 'Kalkulatori i kredisë',
    intro: 'Lëviz rrëshqitësit dhe e sheh menjëherë këstin mujor.',
    price: 'Çmimi i veturës',
    down: 'Kapari',
    term: 'Afati',
    apr: 'Norma e interesit (APR)',
    monthly: 'Kësti mujor',
    perMonth: 'në muaj',
    totalInterest: 'Interesi gjithsej',
    totalCost: 'Kostoja gjithsej',
    loanAmount: 'Shuma e kredisë',
    disclaimer: 'Llogaritje orientuese. Kushtet përfundimtare varen nga miratimi i partnerit financues.',
    applyWhatsApp: 'Apliko përmes WhatsApp',
    requestCall: 'Kërko të të thërrasim',
    callTitle: 'Të thërrasim ne',
    success: 'Faleminderit! Të thërrasim shumë shpejt për financimin.',
    forCar: 'Për: {title}'
  },

  tradeIn: {
    title: 'Vlerësimi i veturës për ndërrim',
    intro: 'Shtatë hapa të shpejtë për vlerën orientuese të veturës tënde.',
    progress: 'Hapi {i} nga {n}',
    stepBrand: 'Marka',
    stepModel: 'Modeli',
    stepYear: 'Viti',
    stepKm: 'Kilometrat',
    stepFuel: 'Karburanti',
    stepCondition: 'Gjendja',
    stepPhone: 'Telefoni',
    brandQ: 'Cila markë është vetura jote?',
    brandPlaceholder: 'Zgjidh markën',
    other: 'Tjetër',
    modelQ: 'Cili model?',
    modelPlaceholder: 'p.sh. Golf, X5, A6',
    yearQ: 'Cili është viti i regjistrimit?',
    kmQ: 'Sa kilometra i ka bërë?',
    fuelQ: 'Me çka punon?',
    conditionQ: 'Në çfarë gjendje është?',
    excellentHint: 'Si e re, pa dëmtime, me histori të plotë servisi.',
    goodHint: 'Konsumim normal, e servisuar rregullisht.',
    fairHint: 'Konsumim i dukshëm ose ka nevojë për riparime.',
    phoneQ: 'Ku mund të të kontaktojmë?',
    estimateTitle: 'Vlera orientuese',
    estimateLabel: 'Vlerësim orientues — oferta përfundimtare pas kontrollit',
    submit: 'Dërgo për ofertë të saktë',
    success: 'Faleminderit! Të thërrasim me ofertë të saktë pasi ta shohim veturën shkurtimisht.',
    whatsappFollow: 'Vazhdo në WhatsApp',
    errBrand: 'Zgjidh markën.',
    errModel: 'Shkruaje modelin.',
    errYear: 'Shkruaj një vit nga 1990 deri në {max}.',
    errKm: 'Shkruaj kilometra nga 0 deri në 999.999.',
    errFuel: 'Zgjidh karburantin.',
    errCondition: 'Zgjidh gjendjen.',
    errPhone: 'Shkruaj një numër telefoni të Kosovës ose ndërkombëtar.',
    start: 'Fillo nga e para'
  },

  brandsPage: {
    eyebrow: 'MARKAT',
    title: 'Nga Alfa Romeo te Volkswagen.',
    sub: 'Numrat janë në kohë reale: ndryshojnë sa herë që vjen ose shitet një veturë.',
    comingSoon: 'Së shpejti',
    vehicles: { one: '{n} veturë', other: '{n} vetura' }
  },

  hallPage: {
    eyebrow: 'SALLA E IKONAVE',
    title: 'Salla e Ikonave',
    sub: 'Vetura që e gjetën pronarin e ri përmes Auto MK.',
    soldBy: 'SHITUR NGA AUTO MK',
    soldIn: 'Shitur në {month} {year}',
    empty: 'Ikonat e para janë rrugës.',
    cta: 'Gjeje ikonën tënde'
  },

  offersPage: {
    eyebrow: 'OFERTAT',
    title: 'Ofertat aktuale',
    sub: 'Vetura të zgjedhura me çmim special, vetëm për kohë të kufizuar.'
  },

  about: {
    eyebrow: 'RRETH NESH',
    title: 'Një sallon i ndërtuar rreth veturës që e dëshiron',
    lead: 'Auto MK është sallon veturash premium dhe luksoze. Çdo veturë e zgjedhim sikur të ishte e jona, dhe e shesim ashtu si do të donim ta blinim vetë.',
    storyTitle: 'Historia jonë',
    story1: 'Filluam me një ide të thjeshtë: blerja e një veture të veçantë duhet të ndihet e veçantë që nga mesazhi i parë, jo vetëm ditën kur i merr çelësat.',
    story2: 'Prandaj mbajmë një stok të zgjedhur me kujdes në vend të një liste të gjatë, e kontrollojmë çdo veturë para se të vijë në sallon, dhe të japim një person që e ndjek blerjen tënde nga fillimi deri në fund.',
    story3: 'Disa nga veturat që i shesim përfundojnë në Sallën tonë të Ikonave. Secila prej tyre është një histori për të cilën jemi krenarë.',
    valuesTitle: 'Çka përfaqësojmë',
    value1Title: 'Sinqeritet',
    value1Text: 'Të tregojmë gjithçka që dimë për veturën, të mirat dhe më pak të mirat.',
    value2Title: 'Kujdes',
    value2Text: 'Çdo veturë kontrollohet dhe përgatitet para se ta shohësh.',
    value3Title: 'Përkushtim',
    value3Text: 'Ndihma jonë nuk përfundon kur largohesh me veturë.',
    showroomTitle: 'Salloni',
    showroomText: 'Eja shihi veturat nga afër: dritat, detajet, zërin. Kafja është nga ne.',
    statsTitle: 'Në shifra',
    ctaTitle: 'Gati ta gjesh tënden?',
    ctaInventory: 'Shiko stokun',
    ctaContact: 'Na kontakto',
    founded: 'Që nga viti {year}'
  },

  contactPage: {
    eyebrow: 'KONTAKTI',
    title: 'Na thirr, na shkruaj ose eja',
    sub: 'Më së shpejti përgjigjemi në WhatsApp. Për një vizitë, rezervo ditën më poshtë.',
    phone: 'Telefoni',
    whatsapp: 'WhatsApp',
    viber: 'Viber',
    email: 'E-mail',
    address: 'Salloni',
    directions: 'Si të vish',
    hours: 'Orari',
    openNow: 'Hapur tani',
    closedOpensAt: 'Mbyllur, hapet në {time}',
    closedOpensTomorrow: 'Mbyllur, hapet nesër në {time}',
    closedOpensOn: 'Mbyllur, hapet {day} në {time}',
    closed: 'Mbyllur',
    closedDay: 'Mbyllur',
    instagram: 'Instagram',
    mapLabel: 'Hartë e stilizuar e zonës rreth sallonit',
    mapCaption: 'Salloni AUTO MK',
    formTitle: 'Rezervo një vizitë',
    formIntro: 'Zgjidh ditën; orën ta konfirmojmë me telefon.'
  },

  actionSheet: {
    title: 'Na kontakto',
    callNumber: 'Thirr {number}',
    whatsapp: 'Shkruaj në WhatsApp',
    copyNumber: 'Kopjo {number}',
    copied: 'Numri u kopjua',
    copyFailed: 'Numri nuk u kopjua'
  },

  notFound: {
    eyebrow: '404',
    title: 'Kjo faqe e humbi rrugën',
    text: 'Adresa mund të jetë shkruar gabim, ose faqja është zhvendosur.',
    home: 'Kthehu në ballinë',
    vehicles: 'Shiko stokun'
  },

  routeError: {
    title: 'Diçka shkoi keq',
    text: 'Faqja nuk mund të shfaqej. Zakonisht rifreskimi e rregullon.',
    reload: 'Rifresko faqen',
    home: 'Kthehu në ballinë'
  },

  wa: {
    car: 'Përshëndetje Auto MK, jam i interesuar për {title} (Kodi {code}). {url}',
    carNoCode: 'Përshëndetje Auto MK, jam i interesuar për {title}. {url}',
    availability: 'Përshëndetje Auto MK, a është ende në dispozicion {title} (Kodi {code})? {url}',
    availabilityNoCode: 'Përshëndetje Auto MK, a është ende në dispozicion {title}? {url}',
    notify: 'Përshëndetje Auto MK, ju lutem më njoftoni kur të vijë {title}. {url}',
    general: 'Përshëndetje Auto MK, dëshiroj disa informata për veturat tuaja.',
    finance: 'Përshëndetje Auto MK, dëshiroj të aplikoj për financim për {title}: çmimi {price}, kapari {down}, {months}, APR {apr}%, rreth {monthly} në muaj.',
    financeNoCar: 'Përshëndetje Auto MK, dëshiroj të aplikoj për financim: çmimi {price}, kapari {down}, {months}, APR {apr}%, rreth {monthly} në muaj.',
    tradeIn: 'Përshëndetje Auto MK, dëshiroj ta ndërroj veturën time {brand} {model} ({year}, {km}, {fuel}, gjendja: {condition}). Vlerësimi juaj orientues: {min} – {max}.',
    search: 'Përshëndetje Auto MK, po kërkoj: {wish}'
  },

  enums: {
    fuel: { petrol: 'Benzinë', diesel: 'Naftë', hybrid: 'Hibride', electric: 'Elektrike', phev: 'Hibride plug-in' },
    transmission: { automatic: 'Automatik', manual: 'Manual' },
    bodyType: { suv: 'SUV', sedan: 'Sedan', coupe: 'Kupe', hatchback: 'Hatchback', wagon: 'Karavan', convertible: 'Kabriolet', pickup: 'Pick-up', van: 'Furgon' },
    drivetrain: { awd: '4x4 (AWD)', rwd: 'Tërheqje e pasme', fwd: 'Tërheqje e përparme' },
    status: { available: 'Në dispozicion', reserved: 'E rezervuar', arriving: 'Në ardhje', sold: 'E shitur' },
    condition: { excellent: 'Shkëlqyeshëm', good: 'Mirë', fair: 'Mesatare' },
    type: { sports: 'Sportive', gt: 'GT', suv: 'SUV', sedan: 'Sedan', convertible: 'Kabriolet', electric: 'Elektrike', luxury: 'Luksoze' }
  },

  date: {
    months: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
    weekdays: ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'],
    weekdaysOn: ['të dielën', 'të hënën', 'të martën', 'të mërkurën', 'të enjten', 'të premten', 'të shtunën']
  },

  toast: {
    dismiss: 'Mbyll'
  }
};

export default sq;
