/** English dictionary. Same key set as sq.js (checked in dev by src/i18n/check.js). */
const en = {
  meta: {
    siteName: 'AUTO MK',
    defaultTitle: 'AUTO MK · Luxury car salon',
    defaultDescription: 'AUTO MK: hand-picked premium and luxury cars, inspected and ready for you. Browse the stock, current offers and the Hall of Icons.',
    titleSuffix: ' · AUTO MK',
    home: { title: 'AUTO MK · Luxury car salon', description: 'Hand-picked premium cars, inspected and ready for you. Browse the stock of AUTO MK, current offers, financing and trade-in.' },
    vehicles: { title: 'Vehicles in stock', description: 'Every car in stock right now at AUTO MK: filter by brand, model, price, year, mileage, fuel and body type.' },
    saved: { title: 'Saved cars', description: 'The cars you saved at AUTO MK.' },
    brands: { title: 'Brands', description: 'From Alfa Romeo to Volkswagen: the brands at AUTO MK, with live counts of the cars in stock.' },
    hall: { title: 'Hall of Icons', description: 'Cars that found their new owners through AUTO MK.' },
    offers: { title: 'Current offers', description: 'Current offers at AUTO MK: selected cars at a special price, for a limited time.' },
    about: { title: 'About us', description: 'Who we are at AUTO MK: hand-picked premium cars, honest advice and personal service.' },
    contact: { title: 'Contact', description: 'Call, write on WhatsApp or visit the AUTO MK showroom. Opening hours and directions.' },
    car: { description: '{title}: {specs}. {price}. See the photos and details at AUTO MK.' },
    notFound: { title: 'Page not found', description: 'This page does not exist at AUTO MK.' }
  },

  common: {
    skipToContent: 'Skip to content',
    close: 'Close',
    cancel: 'Cancel',
    back: 'Back',
    next: 'Next',
    retry: 'Try again',
    loading: 'Loading…',
    clearAll: 'Clear all',
    seeMore: 'See more →',
    askForPrice: 'Ask for price',
    askForPriceUpper: 'ASK FOR PRICE',
    onRequest: 'ON REQUEST',
    onRequestNote: 'price discussed personally',
    code: 'Code {code}',
    ps: '{hp} PS',
    was: 'Was {price}',
    dash: '—',
    newTab: '(opens in a new tab)',
    loadError: 'We couldn’t load this right now.',
    loadErrorHint: 'Check your connection and try again.',
    vehicles: { one: '{n} vehicle', other: '{n} vehicles' },
    photos: { one: '{n} photo', other: '{n} photos' },
    months: { one: '{n} month', other: '{n} months' },
    years: { one: '{n} year', other: '{n} years' },
    days: { one: '{n} day', other: '{n} days' }
  },

  nav: {
    home: 'Home',
    vehicles: 'Vehicles',
    hall: 'Hall of Icons',
    brands: 'Brands',
    offers: 'Offers',
    about: 'About',
    contact: 'Contact',
    saved: 'Saved',
    savedCount: 'Saved ({n})',
    menu: 'Menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main navigation',
    quickNav: 'Quick navigation',
    whatsapp: 'WhatsApp',
    whatsappLabel: 'Chat with us on WhatsApp',
    language: 'Language',
    switchLanguage: 'Switch language: Shqip or English',
    logoHome: 'AUTO MK — home page',
    instagram: 'Instagram',
    facebook: 'Facebook',
    tiktok: 'TikTok'
  },

  intro: {
    label: 'AUTO MK intro',
    skip: 'Skip intro',
    skipBoth: 'Kalo · Skip',
    mute: 'Mute sound',
    unmute: 'Turn sound on',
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
    eyebrow: 'LUXURY CAR SALON',
    line1: 'Power you can see.',
    line2: 'Luxury you can feel.',
    sub: 'Hand-picked premium cars, inspected and ready for you.',
    ctaInventory: 'View Inventory',
    ctaContact: 'Contact Us',
    scroll: 'Scroll',
    statsLabel: 'AUTO MK in numbers',
    statBrands: 'Brands',
    statCars: 'Cars in stock',
    statSold: 'Cars sold'
  },

  search: {
    eyebrow: 'WELCOME TO THE SHOWROOM',
    title: 'Which one are you looking for?',
    label: 'Search the stock',
    placeholder: 'Search {count} cars: {models}…',
    placeholderEmpty: 'Search by brand, model or code',
    submit: 'Search',
    browseAll: 'Browse the whole stock',
    currentOffers: 'Current offers',
    visitHall: 'Visit the Hall of Icons',
    topBrands: 'Top brands in stock',
    cantFind: 'Can’t find it? Tell us what you want',
    suggestions: 'Suggestions',
    brandSuggestion: '{brand} · {count}',
    searchAll: 'Search all cars for “{q}”',
    resultsAvailable: { one: '{n} suggestion available', other: '{n} suggestions available' }
  },

  lead: {
    name: 'Your name',
    phone: 'Phone number',
    phoneHint: 'e.g. 04x xxx xxx or +383 4x xxx xxx',
    email: 'E-mail (optional)',
    notes: 'Message (optional)',
    wish: 'What are you looking for?',
    wishPlaceholder: 'Brand, model, budget, year, colour…',
    car: 'Car (optional)',
    anyCar: 'No specific car',
    date: 'Preferred date',
    whatsappOptIn: 'You can reach me on WhatsApp',
    submit: 'Send',
    sending: 'Sending…',
    success: 'Thank you! We’ll get back to you very soon.',
    error: 'Sending failed. Please try again, or write to us on WhatsApp.',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid phone number.',
    errWish: 'Please tell us what you are looking for.',
    errDate: 'Please choose a date from today onwards.',
    searchTitle: 'Tell us what you want',
    searchIntro: 'Describe the car you are looking for and we will find it for you.',
    notifyTitle: 'Notify me when it arrives',
    notifyMatchTitle: 'Notify me when a match arrives',
    notifyIntro: 'Leave your number and we will let you know first.',
    notifySubmit: 'Notify me',
    askTitle: 'Ask about this car',
    askIntro: 'Leave your number and we will call you about the {title}.',
    viewingTitle: 'Book a viewing',
    viewingIntro: 'Choose a day and we will confirm the time by phone.'
  },

  offers: {
    eyebrow: 'CURRENT OFFERS',
    title: 'Current offers',
    sub: 'Selected cars at a special price, for a limited time.',
    until: 'Until {date}',
    limited: 'Limited time',
    endsToday: 'Ends today',
    endsIn: { one: 'Ends in {n} day', other: 'Ends in {n} days' },
    youSave: 'You save {amount}',
    banner: { one: '{n} car is on offer right now', other: '{n} cars are on offer right now' },
    seeOffers: 'See the offers',
    showOnlyOffers: 'Show only offers',
    empty: 'No offers right now. Check back soon.',
    viewAll: 'All offers'
  },

  featured: {
    eyebrow: 'FEATURED THIS WEEK',
    title: 'Featured this week',
    viewAll: 'View all vehicles'
  },

  brandWall: {
    eyebrow: 'BRANDS',
    title: 'The brands in our showroom',
    viewAll: 'All brands'
  },

  hallRail: {
    eyebrow: 'THE HALL OF ICONS',
    title: 'The Hall of Icons',
    sub: 'Some of the cars that found their new owners through us.',
    soldBy: 'SOLD BY AUTO MK',
    viewAll: 'Visit the Hall of Icons'
  },

  rail: {
    prev: 'Scroll left',
    next: 'Scroll right'
  },

  teasers: {
    eyebrow: 'FINANCING & TRADE-IN',
    financeTitle: 'Finance it your way',
    financeText: 'Choose the down payment and the term, and see the monthly payment straight away.',
    financeCta: 'Open the loan calculator',
    tradeTitle: 'Trade in your car',
    tradeText: 'Answer a few questions and get an indicative value for your car in under a minute.',
    tradeCta: 'Estimate my car'
  },

  why: {
    eyebrow: 'WHY AUTO MK',
    title: 'Cars chosen the way you would choose them',
    inspectedTitle: 'Inspected and verified',
    inspectedText: 'Every car is checked before it reaches the showroom, and we tell you everything we know about it.',
    pricingTitle: 'Clear prices',
    pricingText: 'The price you see is the price we discuss. Where a price is on request, we explain why in person.',
    personalTitle: 'Personal service',
    personalText: 'One conversation, one contact person: from the first message to handing over the keys.',
    financeTitle: 'Financing and trade-in',
    financeText: 'We help with financing and take your current car as part of the deal.',
    statsLabel: 'AUTO MK in numbers'
  },

  contactCta: {
    eyebrow: 'VISIT US',
    title: 'Come and see them in person',
    text: 'Write to us on WhatsApp, call us, or come to the showroom. We will be glad to show you around.',
    whatsapp: 'Write on WhatsApp',
    call: 'Call us',
    directions: 'Get directions',
    contactPage: 'All contact details'
  },

  footer: {
    tagline: 'Hand-picked premium cars, inspected and ready for you.',
    explore: 'Explore',
    contact: 'Contact',
    hours: 'Opening hours',
    follow: 'Follow us',
    sound: 'Intro sound',
    rights: '© {year} Auto MK. All rights reserved.'
  },

  vehicles: {
    eyebrow: 'VEHICLES',
    title: 'Every car in stock right now',
    savedEyebrow: 'SAVED',
    savedTitle: 'Your saved cars',
    savedEmpty: 'You have not saved any cars yet. Tap the heart on a car to keep it here.',
    savedBrowse: 'Browse the stock',
    searchLabel: 'Search the stock',
    searchPlaceholder: 'Brand, model or code',
    brand: 'Brand',
    allBrands: 'All brands',
    model: 'Model',
    allModels: 'All models',
    chooseBrandFirst: 'Choose a brand first',
    sort: 'Sort by',
    sortLatest: 'Latest arrival',
    sortPriceAsc: 'Price ↑',
    sortPriceDesc: 'Price ↓',
    sortYearDesc: 'Year ↓',
    sortYearAsc: 'Year ↑',
    sortKmAsc: 'Km ↑',
    sortHpDesc: 'Power ↓',
    brandStrip: 'Filter by brand',
    filters: 'Filters',
    filtersCount: 'Filters ({n})',
    filtersTitle: 'Filter the stock',
    closeFilters: 'Close filters',
    price: 'Price',
    priceMin: 'Minimum price',
    priceMax: 'Maximum price',
    onlyWithPrice: 'Only with price',
    onlyOffers: 'Only offers',
    year: 'Year',
    yearFrom: 'From year',
    yearTo: 'To year',
    mileage: 'Mileage',
    kmMin: 'Minimum mileage',
    kmMax: 'Maximum mileage',
    fuel: 'Fuel',
    body: 'Body type',
    transmission: 'Transmission',
    any: 'Any',
    showCars: { one: 'Show {n} car', other: 'Show {n} cars' },
    resultCount: { one: '{n} vehicle', other: '{n} vehicles' },
    activeFilters: 'Active filters',
    removeFilter: 'Remove filter: {label}',
    chipSearch: '“{q}”',
    chipPrice: '{min} – {max}',
    chipPriceMin: 'From {min}',
    chipPriceMax: 'Up to {max}',
    chipYear: '{from} – {to}',
    chipYearFrom: 'From {from}',
    chipYearTo: 'Up to {to}',
    chipKm: '{min} – {max}',
    chipKmMin: 'From {min}',
    chipKmMax: 'Up to {max}',
    chipSaved: 'Saved cars',
    loadMore: 'Load more',
    shownOf: 'Showing {shown} of {total}',
    emptyTitle: 'No exact match, yet',
    emptyText: 'We relaxed your filters step by step. These are the closest matches.',
    emptyNone: 'Nothing in stock matches right now, but new cars arrive every week.',
    closest: 'Closest matches',
    withoutFilter: 'Without “{label}”',
    removeSuggestion: 'Try removing a filter:'
  },

  card: {
    more: 'More options for {title}',
    sheetTitle: '{title}',
    save: 'Save to favourites',
    unsave: 'Remove from favourites',
    compare: 'Compare',
    uncompare: 'Remove from compare',
    share: 'Share',
    askWhatsApp: 'Ask on WhatsApp',
    askAbout: 'Ask about this car',
    seeMore: 'See more →',
    open: 'Open {title}',
    badgeReserved: 'RESERVED',
    badgeArriving: 'Arriving in {month}',
    badgeArrivingSoon: 'ARRIVING SOON',
    badgeOffer: 'OFFER',
    badgeNew: 'NEW',
    badgeNewArrival: 'NEW ARRIVAL',
    badgeSold: 'SOLD'
  },

  carousel: {
    label: 'Photos of {title}',
    slide: 'Photo {i} of {n}',
    prev: 'Previous photo',
    next: 'Next photo',
    counter: '{i} / {n}',
    noPhoto: 'Photos coming soon',
    alt: '{title}, photo {i} of {n}'
  },

  favs: {
    added: 'Saved to favourites',
    removed: 'Removed from favourites'
  },

  compare: {
    title: 'Compare cars',
    tray: { one: '{n} of 3 cars selected', other: '{n} of 3 cars selected' },
    open: 'Compare',
    clear: 'Clear',
    remove: 'Remove {title}',
    max: 'You can compare up to 3 cars. Remove one first.',
    added: 'Added to compare',
    removed: 'Removed from compare',
    needTwo: 'Add one more car to compare.',
    feature: 'Feature'
  },

  share: {
    text: 'Take a look at the {title} at Auto MK',
    copied: 'Link copied',
    copyFailed: 'Could not copy the link'
  },

  detail: {
    breadcrumb: 'Breadcrumb',
    gallery: 'Photo gallery',
    openPhoto: 'Open photo {i} of {n} in full screen',
    morePhotos: { one: '+{n} photo', other: '+{n} photos' },
    specs: 'Specifications',
    description: 'Description',
    equipment: 'Equipment',
    similar: 'Similar vehicles',
    whatsapp: 'Chat on WhatsApp',
    viber: 'Viber',
    call: 'Call',
    save: 'Save',
    saved: 'Saved',
    share: 'Share',
    compare: 'Compare',
    financeTeaser: 'Finance it — {pct}% · {years} →',
    priceLabel: 'Price',
    offerLabel: 'Offer price',
    reservedNotice: 'This car is reserved at the moment.',
    askAvailability: 'Ask about availability',
    arrivingNotice: 'Arriving in {month}. Be the first to see it.',
    arrivingSoonNotice: 'Arriving soon. Be the first to see it.',
    soldNotice: 'This car has been sold.',
    soldLabel: 'SOLD',
    findSimilar: 'Find a similar car',
    notFoundTitle: 'This car is no longer here',
    notFoundText: 'It may have been sold or removed. Plenty of others are waiting in the stock.',
    backToStock: 'Back to the stock',
    tradeTitle: 'Have a car to trade in?',
    tradeText: 'Get an indicative value in under a minute.',
    tradeCta: 'Estimate my car',
    contactTitle: 'Interested?',
    year: 'Year',
    km: 'Mileage',
    engine: 'Engine',
    power: 'Power',
    fuel: 'Fuel',
    transmission: 'Transmission',
    body: 'Body type',
    drivetrain: 'Drivetrain',
    colour: 'Colour',
    code: 'Code',
    acceleration: '0–100 km/h',
    topSpeed: 'Top speed'
  },

  lightbox: {
    label: 'Photo viewer: {title}',
    close: 'Close the photo viewer'
  },

  finance: {
    title: 'Loan calculator',
    intro: 'Move the sliders and see the monthly payment straight away.',
    price: 'Vehicle price',
    down: 'Down payment',
    term: 'Term',
    apr: 'Interest rate (APR)',
    monthly: 'Monthly payment',
    perMonth: 'per month',
    totalInterest: 'Total interest',
    totalCost: 'Total cost',
    loanAmount: 'Loan amount',
    disclaimer: 'Indicative calculation. The final terms depend on the approval of the financing partner.',
    applyWhatsApp: 'Apply via WhatsApp',
    requestCall: 'Request a call',
    callTitle: 'We will call you back',
    success: 'Thank you! We will call you about the financing very soon.',
    forCar: 'For: {title}'
  },

  tradeIn: {
    title: 'Trade-in estimator',
    intro: 'Seven quick steps for an indicative value of your car.',
    progress: 'Step {i} of {n}',
    stepBrand: 'Brand',
    stepModel: 'Model',
    stepYear: 'Year',
    stepKm: 'Mileage',
    stepFuel: 'Fuel',
    stepCondition: 'Condition',
    stepPhone: 'Phone',
    brandQ: 'Which brand is your car?',
    brandPlaceholder: 'Choose a brand',
    other: 'Other',
    modelQ: 'Which model?',
    modelPlaceholder: 'e.g. Golf, X5, A6',
    yearQ: 'Which year was it registered?',
    kmQ: 'How many kilometres has it done?',
    fuelQ: 'Which fuel?',
    conditionQ: 'What condition is it in?',
    excellentHint: 'Like new, no damage, full service history.',
    goodHint: 'Normal wear, serviced regularly.',
    fairHint: 'Visible wear or repairs needed.',
    phoneQ: 'Where can we reach you?',
    estimateTitle: 'Indicative range',
    estimateLabel: 'Indicative estimate — final offer after inspection',
    submit: 'Send for a firm offer',
    success: 'Thank you! We will call you with a firm offer after a quick look at the car.',
    whatsappFollow: 'Continue on WhatsApp',
    errBrand: 'Please choose a brand.',
    errModel: 'Please enter the model.',
    errYear: 'Enter a year between 1990 and {max}.',
    errKm: 'Enter a mileage between 0 and 999,999 km.',
    errFuel: 'Please choose the fuel.',
    errCondition: 'Please choose the condition.',
    errPhone: 'Enter a Kosovo or international phone number.',
    start: 'Start again'
  },

  brandsPage: {
    eyebrow: 'BRANDS',
    title: 'From Alfa Romeo to Volkswagen.',
    sub: 'The counts are live: they change as cars arrive and leave.',
    comingSoon: 'Coming soon',
    vehicles: { one: '{n} vehicle', other: '{n} vehicles' }
  },

  hallPage: {
    eyebrow: 'HALL OF ICONS',
    title: 'The Hall of Icons',
    sub: 'Cars that found their new owners through Auto MK.',
    soldBy: 'SOLD BY AUTO MK',
    soldIn: 'Sold in {month} {year}',
    empty: 'The first icons are on their way.',
    cta: 'Find your own icon'
  },

  offersPage: {
    eyebrow: 'OFFERS',
    title: 'Current offers',
    sub: 'Selected cars at a special price, for a limited time only.'
  },

  about: {
    eyebrow: 'ABOUT US',
    title: 'A showroom built around the car you want',
    lead: 'Auto MK is a car salon for premium and luxury cars. We choose every car as if it were our own, and we sell it the way we would want to buy it.',
    storyTitle: 'Our story',
    story1: 'We started with a simple idea: buying a special car should feel special from the first message, not only on the day you get the keys.',
    story2: 'That is why we keep a carefully chosen stock instead of a long list, check every car before it reaches the showroom, and give you one person who follows your purchase from start to finish.',
    story3: 'Some of the cars we sell end up in our Hall of Icons. Every one of them is a story we are proud of.',
    valuesTitle: 'What we stand for',
    value1Title: 'Honesty',
    value1Text: 'We tell you everything we know about a car, the good and the less good.',
    value2Title: 'Care',
    value2Text: 'Every car is inspected and prepared before you see it.',
    value3Title: 'Commitment',
    value3Text: 'Our help does not end when you drive away.',
    showroomTitle: 'The showroom',
    showroomText: 'Come and see the cars in person: the lights, the details, the sound. Coffee is on us.',
    statsTitle: 'In numbers',
    ctaTitle: 'Ready to find yours?',
    ctaInventory: 'View the stock',
    ctaContact: 'Contact us',
    founded: 'Since {year}'
  },

  contactPage: {
    eyebrow: 'CONTACT',
    title: 'Call, write or come by',
    sub: 'We answer fastest on WhatsApp. For a viewing, book a day below.',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    viber: 'Viber',
    email: 'E-mail',
    address: 'Showroom',
    directions: 'Get directions',
    hours: 'Opening hours',
    openNow: 'Open now',
    closedOpensAt: 'Closed, opens at {time}',
    closedOpensTomorrow: 'Closed, opens tomorrow at {time}',
    closedOpensOn: 'Closed, opens {day} at {time}',
    closed: 'Closed',
    closedDay: 'Closed',
    instagram: 'Instagram',
    mapLabel: 'Stylised map of the area around the showroom',
    mapCaption: 'AUTO MK showroom',
    formTitle: 'Book a viewing',
    formIntro: 'Choose a day; we will confirm the time by phone.'
  },

  actionSheet: {
    title: 'Get in touch',
    callNumber: 'Call {number}',
    whatsapp: 'Chat on WhatsApp',
    copyNumber: 'Copy {number}',
    copied: 'Number copied',
    copyFailed: 'Could not copy the number'
  },

  notFound: {
    eyebrow: '404',
    title: 'This page took a wrong turn',
    text: 'The address may be mistyped, or the page has moved.',
    home: 'Back to home',
    vehicles: 'See the stock'
  },

  routeError: {
    title: 'Something went wrong',
    text: 'The page could not be displayed. Reloading usually fixes it.',
    reload: 'Reload the page',
    home: 'Back to home'
  },

  wa: {
    car: 'Hello Auto MK, I’m interested in the {title} (Code {code}). {url}',
    carNoCode: 'Hello Auto MK, I’m interested in the {title}. {url}',
    availability: 'Hello Auto MK, is the {title} (Code {code}) still available? {url}',
    availabilityNoCode: 'Hello Auto MK, is the {title} still available? {url}',
    notify: 'Hello Auto MK, please let me know when the {title} arrives. {url}',
    general: 'Hello Auto MK, I would like some information about your cars.',
    finance: 'Hello Auto MK, I would like to apply for financing for the {title}: price {price}, down payment {down}, {months}, APR {apr}%, about {monthly} per month.',
    financeNoCar: 'Hello Auto MK, I would like to apply for financing: price {price}, down payment {down}, {months}, APR {apr}%, about {monthly} per month.',
    tradeIn: 'Hello Auto MK, I would like to trade in my {brand} {model} ({year}, {km}, {fuel}, condition: {condition}). Your indicative estimate: {min} – {max}.',
    search: 'Hello Auto MK, I am looking for: {wish}'
  },

  enums: {
    fuel: { petrol: 'Petrol', diesel: 'Diesel', hybrid: 'Hybrid', electric: 'Electric', phev: 'Plug-in hybrid' },
    transmission: { automatic: 'Automatic', manual: 'Manual' },
    bodyType: { suv: 'SUV', sedan: 'Sedan', coupe: 'Coupé', hatchback: 'Hatchback', wagon: 'Estate', convertible: 'Convertible', pickup: 'Pick-up', van: 'Van' },
    drivetrain: { awd: 'All-wheel drive', rwd: 'Rear-wheel drive', fwd: 'Front-wheel drive' },
    status: { available: 'Available', reserved: 'Reserved', arriving: 'Arriving', sold: 'Sold' },
    condition: { excellent: 'Excellent', good: 'Good', fair: 'Fair' },
    type: { sports: 'Sports', gt: 'GT', suv: 'SUV', sedan: 'Sedan', convertible: 'Convertible', electric: 'Electric', luxury: 'Luxury' }
  },

  date: {
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    weekdaysOn: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },

  toast: {
    dismiss: 'Dismiss'
  }
};

export default en;
