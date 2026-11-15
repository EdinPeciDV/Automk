const { fold } = require('./fold');

const TYPES         = ['sports', 'gt', 'suv', 'sedan', 'convertible', 'electric', 'luxury'];
const BODY_TYPES    = ['suv', 'sedan', 'coupe', 'hatchback', 'wagon', 'convertible', 'pickup', 'van'];
const DRIVETRAINS   = ['awd', 'rwd', 'fwd'];
const FUELS         = ['petrol', 'diesel', 'hybrid', 'electric', 'phev'];
const TRANSMISSIONS = ['automatic', 'manual'];
const STATUSES      = ['available', 'reserved', 'arriving', 'sold'];

/* Lead sources sent by the new web app */
const LEAD_SOURCES  = ['card', 'detail', 'search', 'finance', 'trade-in', 'contact', 'notify'];
/* Values the legacy site (autoverse-site) sends; accepted until the cutover */
const LEGACY_LEAD_SOURCES = ['website', 'finder', 'quick-form'];
const LANGS = ['sq', 'en'];

const FUEL_ALIASES = {
  petrol: 'petrol', benzine: 'petrol', benzin: 'petrol', benzina: 'petrol', gasoline: 'petrol', gas: 'petrol',
  diesel: 'diesel', dizel: 'diesel', nafte: 'diesel',
  hybrid: 'hybrid', hibrid: 'hybrid', 'mild hybrid': 'hybrid', 'full hybrid': 'hybrid', hev: 'hybrid',
  electric: 'electric', elektrik: 'electric', elektrike: 'electric', ev: 'electric', bev: 'electric',
  phev: 'phev', 'plug-in hybrid': 'phev', 'plugin hybrid': 'phev', 'plug in hybrid': 'phev', 'plug-in': 'phev'
};

const TRANSMISSION_ALIASES = {
  automatic: 'automatic', auto: 'automatic', automatik: 'automatic', automatike: 'automatic',
  at: 'automatic', dct: 'automatic', dsg: 'automatic', pdk: 'automatic', cvt: 'automatic', tiptronic: 'automatic',
  manual: 'manual', manuale: 'manual', manuel: 'manual', mt: 'manual'
};

/** Map any stored/entered fuel value to its key. Unknown values stay folded. */
function normalizeFuel(value) {
  const f = fold(value);
  return FUEL_ALIASES[f] || f;
}

function normalizeTransmission(value) {
  const t = fold(value);
  return TRANSMISSION_ALIASES[t] || t;
}

module.exports = {
  TYPES, BODY_TYPES, DRIVETRAINS, FUELS, TRANSMISSIONS, STATUSES,
  LEAD_SOURCES, LEGACY_LEAD_SOURCES, LANGS,
  normalizeFuel, normalizeTransmission
};
