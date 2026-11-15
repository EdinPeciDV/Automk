import React, { useEffect, useState } from 'react';
import api from '../api';

const SOURCES = {
  card: 'Karta e veturës', detail: 'Faqja e veturës', search: 'Kërkimi', finance: 'Financimi',
  'trade-in': 'Ndërrimi', contact: 'Kontakti', notify: 'Më njofto',
  website: 'Faqja e vjetër', finder: 'Faqja e vjetër (gjetësi)', 'quick-form': 'Faqja e vjetër (forma)'
};
const CONDITIONS = { excellent: 'Shkëlqyeshëm', good: 'Mirë', fair: 'Mesatare' };
const FUELS = { petrol: 'Benzinë', diesel: 'Naftë', hybrid: 'Hibride', electric: 'Elektrike', phev: 'Hibride plug-in' };
const PAGE = 25;

const eur = n => (n == null ? '—' : '€' + Math.round(Number(n)).toLocaleString('de-DE'));
const when = s => {
  if (!s) return '';
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? s.replace(' ', 'T') + 'Z' : s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleString('sq-AL', { dateStyle: 'medium', timeStyle: 'short' });
};

/** Leads (GET /api/leads, admin only): newest first, filter by source, readable trade-in / finance details. */
export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE) });
    if (source) params.set('source', source);
    api.get('/leads?' + params.toString())
      .then(r => {
        if (cancelled) return;
        setLeads(r.data);
        setTotal(Number(r.headers['x-total-count']) || r.data.length);
      })
      .catch(() => { if (!cancelled) setError('Dështoi ngarkimi i kërkesave'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page, source]);

  const pages = Math.max(1, Math.ceil(total / PAGE));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: '#D4B97A' }}>
          Kërkesat <span style={{ color: '#9A9486', fontSize: 18 }}>({total})</span>
        </h1>
        <select value={source} onChange={e => { setSource(e.target.value); setPage(1); }} style={{ width: 220 }} aria-label="Burimi">
          <option value="">Të gjitha burimet</option>
          {Object.entries(SOURCES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}

      {loading ? (
        <div style={{ padding: 60, textAlign: 'center' }}><div className="spinner" style={{ margin: 'auto' }} /></div>
      ) : leads.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 50, color: '#9A9486' }}>Ende asnjë kërkesë.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {leads.map(l => <LeadCard key={l.id} lead={l} />)}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center gap-2" style={{ marginTop: 20, justifyContent: 'center' }}>
          <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Para</button>
          <span className="text-sm text-stone">Faqja {page} / {pages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>Pas →</button>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }) {
  if (children == null || children === '' || children === false) return null;
  return (
    <div style={{ display: 'flex', gap: 10, fontSize: 13, lineHeight: 1.6 }}>
      <span className="text-stone" style={{ minWidth: 120 }}>{label}</span>
      <span style={{ flex: 1, whiteSpace: 'pre-line' }}>{children}</span>
    </div>
  );
}

function LeadCard({ lead }) {
  const car = lead.car ? `${lead.car.brand} ${lead.car.model}${lead.car.year ? ' ' + lead.car.year : ''}${lead.car.code ? ' · Kodi ' + lead.car.code : ''}` : lead.preferredCar;
  const ti = lead.tradeIn;
  const fi = lead.finance;
  return (
    <div className="card" style={{ padding: '16px 18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-source">{SOURCES[lead.source] || lead.source}</span>
          {lead.lang && <span className="badge" style={{ background: 'rgba(255,255,255,.08)', color: '#F5F1E8' }}>{lead.lang.toUpperCase()}</span>}
          {lead.whatsapp && <span className="badge" style={{ background: 'rgba(37,211,102,.15)', color: '#25D366' }}>WhatsApp OK</span>}
        </div>
        <span className="text-sm text-stone">{when(lead.createdAt)}</span>
      </div>
      <Row label="Emri">{lead.name}</Row>
      <Row label="Telefoni">{lead.phone && <a href={`tel:${lead.phone}`}>{lead.phone}</a>}</Row>
      <Row label="E-mail">{lead.email && <a href={`mailto:${lead.email}`}>{lead.email}</a>}</Row>
      <Row label="Vetura">{car}</Row>
      <Row label="Data e preferuar">{lead.date}</Row>
      <Row label="Markat">{lead.brands && lead.brands.length ? lead.brands.join(', ') : null}</Row>
      <Row label="Buxheti">{lead.budgetMin != null || lead.budgetMax != null ? `${eur(lead.budgetMin)} – ${eur(lead.budgetMax)}` : null}</Row>
      <Row label="Km maks.">{lead.maxKm != null ? Number(lead.maxKm).toLocaleString('de-DE') + ' km' : null}</Row>
      <Row label="Vitet">{lead.yearFrom || lead.yearTo ? `${lead.yearFrom || '…'} – ${lead.yearTo || '…'}` : null}</Row>
      <Row label="Karburanti">{lead.fuel}</Row>
      <Row label="Transmisioni">{lead.transmission}</Row>
      <Row label="Shënime">{lead.notes}</Row>
      {ti && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,.04)' }}>
          <div style={{ fontSize: 12, color: '#D4B97A', marginBottom: 6 }}>Vetura për ndërrim</div>
          <Row label="Vetura">{[ti.brand, ti.model, ti.year].filter(Boolean).join(' ')}</Row>
          <Row label="Kilometrat">{ti.km != null ? Number(ti.km).toLocaleString('de-DE') + ' km' : null}</Row>
          <Row label="Karburanti">{FUELS[ti.fuel] || ti.fuel}</Row>
          <Row label="Gjendja">{CONDITIONS[ti.condition] || ti.condition}</Row>
          <Row label="Vlerësimi">{ti.estimateMin != null ? `${eur(ti.estimateMin)} – ${eur(ti.estimateMax)}` : null}</Row>
        </div>
      )}
      {fi && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 8, background: 'rgba(255,255,255,.04)' }}>
          <div style={{ fontSize: 12, color: '#D4B97A', marginBottom: 6 }}>Financimi</div>
          <Row label="Çmimi">{eur(fi.price)}</Row>
          <Row label="Kapari">{eur(fi.downPayment)}</Row>
          <Row label="Afati">{fi.months != null ? `${fi.months} muaj` : null}</Row>
          <Row label="APR">{fi.apr != null ? `${fi.apr}%` : null}</Row>
          <Row label="Kësti mujor">{fi.monthly != null ? `€${Number(fi.monthly).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : null}</Row>
        </div>
      )}
    </div>
  );
}
