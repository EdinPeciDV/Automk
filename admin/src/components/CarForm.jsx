import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import ImageUpload from './ImageUpload';

const BRANDS = [
  { slug: 'volkswagen',  name: 'Volkswagen'   },
  { slug: 'bmw',         name: 'BMW'          },
  { slug: 'mercedes-benz',name:'Mercedes-Benz'},
  { slug: 'audi',        name: 'Audi'         },
  { slug: 'alfa-romeo',  name: 'Alfa Romeo'   },
  { slug: 'lamborghini', name: 'Lamborghini'  },
  { slug: 'ferrari',     name: 'Ferrari'      },
  { slug: 'porsche',     name: 'Porsche'      },
  { slug: 'maserati',    name: 'Maserati'     },
  { slug: 'bentley',     name: 'Bentley'      },
  { slug: 'rolls-royce', name: 'Rolls-Royce'  },
  { slug: 'aston-martin',name: 'Aston Martin' },
  { slug: 'mclaren',     name: 'McLaren'      },
  { slug: 'land-rover',  name: 'Land Rover'   },
  { slug: 'tesla',       name: 'Tesla'        },
];

const TYPES = ['sports','gt','suv','sedan','convertible','electric','luxury'];
const FUELS = [
  ['petrol', 'Benzinë'], ['diesel', 'Naftë'], ['hybrid', 'Hibride'],
  ['electric', 'Elektrike'], ['phev', 'Hibride plug-in']
];
const TRANSMISSIONS = [['automatic', 'Automatik'], ['manual', 'Manual']];
const STATUSES = [
  ['available', 'Në dispozicion'], ['reserved', 'E rezervuar'],
  ['arriving', 'Në ardhje'], ['sold', 'E shitur']
];
const BODY_TYPES = [
  ['suv', 'SUV'], ['sedan', 'Sedan'], ['coupe', 'Kupe'], ['hatchback', 'Hatchback'],
  ['wagon', 'Karavan'], ['convertible', 'Kabriolet'], ['pickup', 'Pick-up'], ['van', 'Furgon']
];
const DRIVETRAINS = [['awd', '4x4 (AWD)'], ['rwd', 'Tërheqje e pasme (RWD)'], ['fwd', 'Tërheqje e përparme (FWD)']];

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  brandSlug:'', model:'', type:'', year: new Date().getFullYear(),
  km:'', price:'', askForPrice:false, currency:'EUR', fuel:'petrol', transmission:'automatic',
  hp:'', acceleration:'', topSpeed:'', colour:'',
  status:'available', arrivalDate:'', soldAt:'', featured:false, description:'',
  code:'', engine:'', bodyType:'', drivetrain:'',
  offerPrice:'', offerEndsAt:'', descriptionSq:'', descriptionEn:'', features:''
};

/* Fields sent in the multipart body (askForPrice is UI-only: it sends an empty price) */
const SENT = [
  'brandSlug','model','type','year','km','price','currency','fuel','transmission','hp','acceleration',
  'topSpeed','colour','status','arrivalDate','soldAt','featured','description','code','engine','bodyType',
  'drivetrain','offerPrice','offerEndsAt','descriptionSq','descriptionEn'
];

export default function CarForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm]       = useState(EMPTY);
  const [images, setImages]   = useState([]);      /* new File objects */
  const [keepImgs, setKeepImgs] = useState([]);    /* existing URLs to keep */
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  /* model autocomplete */
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug]         = useState(false);
  const sugRef = useRef(null);
  const detectTimeout = useRef(null);

  /* load car for edit */
  useEffect(() => {
    if (!isEdit) return;
    api.get('/cars/' + id).then(r => {
      const c = r.data;
      setForm({
        brandSlug: c.brandSlug || '', model: c.model || '', type: c.type || '',
        year: c.year, km: c.km ?? '', price: c.price ?? '', askForPrice: c.price == null,
        currency: c.currency || 'EUR',
        fuel: c.fuel || 'petrol', transmission: c.transmission || 'automatic',
        hp: c.hp ?? '', acceleration: c.acceleration || '',
        topSpeed: c.topSpeed || '', colour: c.colour || '',
        status: c.status || 'available', arrivalDate: c.arrivalDate || '',
        soldAt: c.soldAt ? String(c.soldAt).slice(0, 10) : '',
        featured: !!c.featured, description: c.description || '',
        code: c.code || '', engine: c.engine || '', bodyType: c.bodyType || '', drivetrain: c.drivetrain || '',
        offerPrice: c.offerPrice ?? '', offerEndsAt: c.offerEndsAt ? String(c.offerEndsAt).slice(0, 10) : '',
        descriptionSq: c.descriptionSq || '', descriptionEn: c.descriptionEn || '',
        features: (c.features || []).join('\n')
      });
      setKeepImgs(c.images || []);
      setLoading(false);
    }).catch(() => { setError('Dështoi ngarkimi i makinës'); setLoading(false); });
  }, [id]);

  /* close suggestions on outside click */
  useEffect(() => {
    function handler(e) {
      if (sugRef.current && !sugRef.current.contains(e.target)) setShowSug(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function set(key, val) { setForm(prev => ({ ...prev, [key]: val })); }

  function setStatus(val) {
    setForm(prev => ({ ...prev, status: val, soldAt: val === 'sold' ? (prev.soldAt || today()) : prev.soldAt }));
  }

  /* model change → detect brand automatically */
  function handleModelChange(val) {
    set('model', val);
    clearTimeout(detectTimeout.current);
    if (val.length < 2) { setSuggestions([]); setShowSug(false); return; }

    detectTimeout.current = setTimeout(async () => {
      try {
        const { data: sugs } = await api.get('/models/suggestions?q=' + encodeURIComponent(val));
        setSuggestions(sugs);
        setShowSug(sugs.length > 0);

        const { data: detected } = await api.get('/models/detect?q=' + encodeURIComponent(val));
        if (detected) {
          setForm(prev => ({
            ...prev,
            model: val,
            brandSlug: prev.brandSlug || detected.brandSlug
          }));
        }
      } catch {}
    }, 300);
  }

  function pickSuggestion(sug) {
    setForm(prev => ({ ...prev, model: sug.model, brandSlug: sug.brandSlug }));
    setSuggestions([]);
    setShowSug(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const fd = new FormData();
      SENT.forEach(k => {
        let v = form[k];
        if (k === 'price' && form.askForPrice) v = '';
        if (k === 'featured') v = form.featured ? 'true' : 'false';
        if (k === 'soldAt' && form.status !== 'sold') v = '';
        if (k === 'arrivalDate' && form.status !== 'arriving') v = '';
        fd.append(k, v == null ? '' : String(v));
      });
      const features = form.features.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      fd.append('features', JSON.stringify(features));
      fd.append('keepImages', JSON.stringify(keepImgs));
      images.forEach(f => fd.append('images', f));

      if (isEdit) {
        await api.put('/cars/' + id, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/cars', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Ruajtja dështoi');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div style={{ padding: 60, textAlign: 'center' }}><div className="spinner" style={{ margin: 'auto' }} /></div>;

  return (
    <div>
      <div className="flex items-center gap-2" style={{ marginBottom: 28 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/dashboard')}>← Kthehu</button>
        <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: '#D4B97A' }}>
          {isEdit ? 'Ndrysho Makinën' : 'Shto Makinë të Re'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── Photos ── */}
        <div className="card">
          <h2 style={sectionTitle}>Fotot</h2>
          <ImageUpload
            existing={keepImgs}
            onExistingChange={setKeepImgs}
            onNewFiles={setImages}
          />
        </div>

        {/* ── Identity ── */}
        <div className="card">
          <h2 style={sectionTitle}>Identiteti i Makinës</h2>
          <div className="grid-2 mt-2">

            {/* Model with autocomplete + brand detection */}
            <div ref={sugRef} style={{ position: 'relative' }}>
              <label htmlFor="f-model">Modeli *</label>
              <input
                id="f-model"
                value={form.model}
                onChange={e => handleModelChange(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSug(true)}
                placeholder="p.sh. M3 Competition"
                required
              />
              {showSug && suggestions.length > 0 && (
                <ul style={sugStyle}>
                  {suggestions.map(s => (
                    <li key={s.model + s.brandSlug} style={sugItem} onMouseDown={() => pickSuggestion(s)}>
                      <span>{s.model}</span>
                      <span style={{ color: '#9A9486', fontSize: 11 }}>{s.brandName}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Brand — auto-filled from model, or manual override */}
            <div>
              <label htmlFor="f-brand">
                Brendi *
                {form.brandSlug && <span style={{ color: '#D4B97A', marginLeft: 8, fontSize: 11 }}>✓ u gjet automatikisht</span>}
              </label>
              <select id="f-brand" value={form.brandSlug} onChange={e => set('brandSlug', e.target.value)} required>
                <option value="">— Zgjidh brendin —</option>
                {BRANDS.map(b => <option key={b.slug} value={b.slug}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="f-type">Tipi *</label>
              <select id="f-type" value={form.type} onChange={e => set('type', e.target.value)} required>
                <option value="">— Zgjidh tipin —</option>
                {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="f-year">Viti *</label>
              <input id="f-year" type="number" value={form.year} onChange={e => set('year', e.target.value)} min="1990" max={new Date().getFullYear()+2} required />
            </div>

            <div>
              <label htmlFor="f-code">Kodi i stokut (p.sh. 8099)</label>
              <input id="f-code" value={form.code} onChange={e => set('code', e.target.value)} placeholder="8099" maxLength={40} />
            </div>

            <div>
              <label htmlFor="f-body">Karroceria</label>
              <select id="f-body" value={form.bodyType} onChange={e => set('bodyType', e.target.value)}>
                <option value="">— Pa caktuar —</option>
                {BODY_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ── Price & offer ── */}
        <div className="card">
          <h2 style={sectionTitle}>Çmimi &amp; Oferta</h2>
          <div className="grid-3 mt-2">
            <div>
              <label htmlFor="f-price">Çmimi {form.askForPrice ? '' : '*'}</label>
              <input id="f-price" type="number" value={form.askForPrice ? '' : form.price} onChange={e => set('price', e.target.value)} min="0"
                required={!form.askForPrice} disabled={form.askForPrice} placeholder={form.askForPrice ? 'Çmimi me kërkesë' : ''} />
              <label style={checkLabel}>
                <input type="checkbox" checked={form.askForPrice} onChange={e => set('askForPrice', e.target.checked)} style={{ width: 'auto' }} />
                Çmimi me kërkesë (pa çmim në faqe)
              </label>
            </div>
            <div>
              <label htmlFor="f-currency">Valuta</label>
              <select id="f-currency" value={form.currency} onChange={e => set('currency', e.target.value)}>
                <option>EUR</option><option>USD</option><option>GBP</option><option>CHF</option>
              </select>
            </div>
            <div />
            <div>
              <label htmlFor="f-offer">Çmimi në ofertë</label>
              <input id="f-offer" type="number" value={form.offerPrice} onChange={e => set('offerPrice', e.target.value)} min="0" placeholder="bosh = pa ofertë" />
            </div>
            <div>
              <label htmlFor="f-offer-end">Oferta skadon më</label>
              <input id="f-offer-end" type="date" value={form.offerEndsAt} onChange={e => set('offerEndsAt', e.target.value)} />
              <p className="text-sm text-stone" style={{ marginTop: 6 }}>Bosh = “për kohë të kufizuar”, pa datë skadimi.</p>
            </div>
          </div>
        </div>

        {/* ── Specs ── */}
        <div className="card">
          <h2 style={sectionTitle}>Specifikimet</h2>
          <div className="grid-3 mt-2">
            <div>
              <label htmlFor="f-km">Kilometrazha (km) *</label>
              <input id="f-km" type="number" value={form.km} onChange={e => set('km', e.target.value)} min="0" required />
            </div>
            <div>
              <label htmlFor="f-engine">Motori (p.sh. 3.0 L)</label>
              <input id="f-engine" value={form.engine} onChange={e => set('engine', e.target.value)} placeholder="3.0 L" maxLength={60} />
            </div>
            <div>
              <label htmlFor="f-hp">Fuqia (PS)</label>
              <input id="f-hp" type="number" value={form.hp} onChange={e => set('hp', e.target.value)} min="0" />
            </div>
            <div>
              <label htmlFor="f-fuel">Karburanti</label>
              <select id="f-fuel" value={form.fuel} onChange={e => set('fuel', e.target.value)}>
                {FUELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-trans">Transmisioni</label>
              <select id="f-trans" value={form.transmission} onChange={e => set('transmission', e.target.value)}>
                {TRANSMISSIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-drive">Tërheqja</label>
              <select id="f-drive" value={form.drivetrain} onChange={e => set('drivetrain', e.target.value)}>
                <option value="">— Pa caktuar —</option>
                {DRIVETRAINS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-acc">0–100 km/h (p.sh. 3.9s)</label>
              <input id="f-acc" value={form.acceleration} onChange={e => set('acceleration', e.target.value)} placeholder="3.9s" />
            </div>
            <div>
              <label htmlFor="f-top">Shpejtësia maksimale (p.sh. 290 km/h)</label>
              <input id="f-top" value={form.topSpeed} onChange={e => set('topSpeed', e.target.value)} placeholder="290 km/h" />
            </div>
            <div>
              <label htmlFor="f-colour">Ngjyra</label>
              <input id="f-colour" value={form.colour} onChange={e => set('colour', e.target.value)} placeholder="Dravit Grey" />
            </div>
          </div>
        </div>

        {/* ── Status ── */}
        <div className="card">
          <h2 style={sectionTitle}>Statusi &amp; Dukshmëria</h2>
          <div className="grid-3 mt-2">
            <div>
              <label htmlFor="f-status">Statusi</label>
              <select id="f-status" value={form.status} onChange={e => setStatus(e.target.value)}>
                {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            {form.status === 'arriving' && (
              <div>
                <label htmlFor="f-arrival">Muaji i mbërritjes</label>
                <input id="f-arrival" type="month" value={(form.arrivalDate || '').slice(0, 7)} onChange={e => set('arrivalDate', e.target.value)} />
              </div>
            )}
            {form.status === 'sold' && (
              <div>
                <label htmlFor="f-sold">Data e shitjes</label>
                <input id="f-sold" type="date" value={form.soldAt} onChange={e => set('soldAt', e.target.value)} max={today()} />
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, textTransform: 'none', fontSize: 13, color: '#F5F1E8' }}>
                <input type="checkbox" checked={form.featured} onChange={e => set('featured', e.target.checked)} style={{ width: 'auto' }} />
                Featuro këtë makinë (shfaqet e para)
              </label>
            </div>
          </div>
          {form.status === 'sold' && (
            <p className="text-sm text-stone" style={{ marginTop: 12 }}>
              Veturat e shitura dalin vetëm në “Salla e Ikonave”, pa çmim.
            </p>
          )}
        </div>

        {/* ── Description ── */}
        <div className="card">
          <h2 style={sectionTitle}>Përshkrimi</h2>
          <div className="grid-2 mt-2">
            <div>
              <label htmlFor="f-desc-sq">Përshkrimi në shqip</label>
              <textarea id="f-desc-sq" rows={5} value={form.descriptionSq} onChange={e => set('descriptionSq', e.target.value)} placeholder="Shfaqet kur vizitori zgjedh shqip…" />
            </div>
            <div>
              <label htmlFor="f-desc-en">Përshkrimi në anglisht</label>
              <textarea id="f-desc-en" rows={5} value={form.descriptionEn} onChange={e => set('descriptionEn', e.target.value)} placeholder="Shown when the visitor chooses English…" />
            </div>
          </div>
          <div className="mt-2">
            <label htmlFor="f-desc">Përshkrimi i përgjithshëm (rezervë, kur mungon gjuha)</label>
            <textarea id="f-desc" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Opsional…" />
          </div>
        </div>

        {/* ── Equipment ── */}
        <div className="card">
          <h2 style={sectionTitle}>Pajisjet</h2>
          <div className="mt-2">
            <label htmlFor="f-features">Një pajisje për rresht</label>
            <textarea id="f-features" rows={6} value={form.features} onChange={e => set('features', e.target.value)}
              placeholder={'Frena karbon-qeramike\nKulm panoramik\nHead-up display'} />
          </div>
        </div>

        {error && <p className="error-msg" role="alert">{error}</p>}

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ minWidth: 140, justifyContent: 'center' }}>
            {saving ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Duke ruajtur…</> : isEdit ? '✓ Ruaj Ndryshimet' : '✓ Posto Makinën'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/dashboard')}>
            Anulo
          </button>
        </div>

      </form>
    </div>
  );
}

const sectionTitle = { fontFamily: "'Cormorant Garamond',serif", fontSize: 20, color: '#D4B97A' };
const checkLabel = {
  display: 'flex', alignItems: 'center', gap: 8, marginTop: 10,
  textTransform: 'none', fontSize: 12, color: '#F5F1E8', letterSpacing: 0
};

const sugStyle = {
  position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
  background: '#14213D', border: '1px solid rgba(212,185,122,.2)', borderRadius: 8,
  marginTop: 4, maxHeight: 220, overflowY: 'auto', listStyle: 'none',
  boxShadow: '0 8px 24px rgba(0,0,0,.4)'
};
const sugItem = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: '10px 14px', cursor: 'pointer', fontSize: 13,
  borderBottom: '1px solid rgba(212,185,122,.06)',
  transition: 'background .1s'
};
