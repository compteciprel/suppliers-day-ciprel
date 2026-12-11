'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function SuppliersDayRegistration() {
  const [totalInscrits, setTotalInscrits] = useState<number>(0);

  const fetchCount = async () => {
    try {
      const { count } = await supabase
        .from('visiteurs_suppliers_day')
        .select('*', { count: 'exact', head: true });
      if (typeof count === 'number') setTotalInscrits(count);
    } catch {}
  };

  useEffect(() => {
    fetchCount();
    const timer = setInterval(fetchCount, 10000);
    return () => clearInterval(timer);
  }, []);
  const [formData, setFormData] = useState({
    nom: '',
    prenoms: '',
    societe: '',
    fonction: '',
    contact: '',
    email: '',
    consentement: false,
  });

  const [loading, setLoading] = useState(false);
  const [visitor, setVisitor] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(-10);
    const formatted = digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
    setFormData({ ...formData, contact: formatted ? `(+225) ${formatted}` : '' });
  };

  const capitalizeWords = (str: string) =>
    str.replace(/\b\w/g, (char) => char.toUpperCase());

  const formatRegNumber = (num: number) =>
    `SD-2026-${String(num).padStart(3, '0')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.consentement) {
      setError('Veuillez cocher la case de consentement avant de valider.');
      return;
    }

    setLoading(true);
    setError(null);

    const { data: existing, error: selectErr } = await supabase
      .from('visiteurs_suppliers_day')
      .select('*')
      .eq('contact', formData.contact)
      .maybeSingle();

    if (selectErr) {
      setLoading(false);
      setError(`Erreur de connexion : ${selectErr.message}`);
      return;
    }

    if (existing) {
      setLoading(false);
      setVisitor(existing);
      fetchCount();
      return;
    }

    const payload = {
      nom: formData.nom.trim().toUpperCase(),
      prenoms: capitalizeWords(formData.prenoms.trim()),
      societe: formData.societe.trim(),
      fonction: formData.fonction.trim(),
      contact: formData.contact,
      email: formData.email.trim().toLowerCase(),
      consentement: formData.consentement,
    };

    const { data, error: sbError } = await supabase
      .from('visiteurs_suppliers_day')
      .insert([payload])
      .select()
      .single();

    setLoading(false);

    if (sbError) {
      setError(`Erreur lors de l'enregistrement : ${sbError.message}`);
    } else {
      setVisitor(data);
      fetchCount();
    }
  };

  const HeroHeader = () => (
    <div className="w-full max-w-md mx-auto text-center pt-4 pb-5 px-4">
      <div className="flex items-center justify-center mb-3">
        <img
          src="/logo-ciprel.png"
          alt="CIPREL Plus de 30 ans d'expérience"
          className="h-24 sm:h-28 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]"
        />
      </div>

      <div className="inline-block px-4 py-1 rounded-full bg-orange-950/85 border border-orange-500/70 text-orange-400 text-[11px] font-bold uppercase tracking-widest mb-2 shadow">
        CIPREL • Plus de 30 ans d'expérience
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-md">
        SUPPLIERS DAY
      </h1>

      <p className="text-sm sm:text-base font-bold text-orange-400 mt-1 drop-shadow">
        11 Décembre 2026 • Salle Polyvalente
      </p>

      <p className="text-xs text-slate-200 mt-0.5 drop-shadow">
        Formulaire d'enregistrement des participants
      </p>
    </div>
  );

  // ÉCRAN APRÈS VALIDATION (SANS QR CODE : REMERCIEMENTS + NUMÉRO + IMAGE CONTACTS TÉLÉCHARGEABLE)
  if (visitor) {
    const regNumber = formatRegNumber(visitor.numero_enregistrement);

    return (
      <div
        className="notranslate min-h-screen bg-slate-900 bg-cover bg-center bg-fixed flex flex-col items-center justify-start py-4 px-4"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.72), rgba(15,23,42,0.85)), url('/bg-ciprel.jpg')",
        }}
      >
      {/* Badge compteur en direct style SIREX */}
      <div className="w-full max-w-4xl mx-auto flex justify-end mb-3">
        <a
          href="/admin"
          className="inline-flex items-center gap-2.5 bg-white/95 hover:bg-white text-slate-800 px-3.5 py-1.5 rounded-full shadow-md border border-slate-200/80 transition"
          title="Accéder au suivi des enregistrements"
        >
          <span className="text-orange-500 text-base">🛡️</span>
          <span className="text-sm font-bold tracking-tight text-slate-800">
            Participants
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-xs font-extrabold">
            {totalInscrits}
          </span>
        </a>
      </div>
        <HeroHeader />

        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border-t-[6px] border-orange-500 mb-6">
          <div className="p-6 text-center space-y-5">
            {/* Message de remerciement + Numéro d'enregistrement */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-2">
              <div className="w-12 h-12 mx-auto bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-2xl font-bold">
                ✓
              </div>
              <h2 className="text-emerald-900 font-extrabold text-lg">
                Merci pour votre enregistrement !
              </h2>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Bienvenue <span className="font-bold">{visitor.nom} {visitor.prenoms}</span> ({visitor.societe}). Votre participation au <span className="font-semibold">Suppliers Day CIPREL</span> est bien confirmée sous le numéro :
              </p>
              <div className="pt-1">
                <span className="inline-block px-5 py-2 bg-white border-2 border-emerald-600 rounded-xl font-mono text-xl font-extrabold text-slate-900 tracking-wider shadow-sm">
                  {regNumber}
                </span>
              </div>
            </div>

            {/* Image des contacts utiles CIPREL + Bouton de téléchargement */}
            <div className="border-t border-slate-200 pt-4 text-left">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-700 mb-2.5 text-center">
                Contacts utiles CIPREL
              </p>
              <div className="rounded-xl overflow-hidden border border-slate-300 bg-slate-100 shadow-sm">
                <img
                  src="/contacts-ciprel.png"
                  alt="Fiche contacts CIPREL Suppliers Day"
                  className="w-full h-auto object-contain"
                  onError={(e) => {
                    (e.currentTarget.parentElement!.parentElement as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <a
                href="/contacts-ciprel.png"
                download="Contacts_CIPREL_Suppliers_Day.png"
                className="mt-3 w-full flex items-center justify-center gap-2 py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md transition"
              >
                <span>⬇️</span> Télécharger la fiche contacts
              </a>
            </div>

            <button
              onClick={() => {
                setVisitor(null);
      fetchCount();
                setFormData({
                  nom: '',
                  prenoms: '',
                  societe: '',
                  fonction: '',
                  contact: '',
                  email: '',
                  consentement: false,
                });
              }}
              className="w-full py-2 text-slate-500 hover:text-slate-800 text-xs font-semibold underline transition"
            >
              Enregistrer un autre participant
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FORMULAIRE D'ENREGISTREMENT
  return (
    <div
      className="notranslate min-h-screen bg-slate-900 bg-cover bg-center bg-fixed flex flex-col items-center justify-start py-4 px-4"
      style={{
        backgroundImage:
          "linear-gradient(rgba(15,23,42,0.68), rgba(15,23,42,0.82)), url('/bg-ciprel.jpg')",
      }}
    >
      {/* Badge compteur en direct style SIREX */}
      <div className="w-full max-w-4xl mx-auto flex justify-end mb-3">
        <a
          href="/admin"
          className="inline-flex items-center gap-2.5 bg-white/95 hover:bg-white text-slate-800 px-3.5 py-1.5 rounded-full shadow-md border border-slate-200/80 transition"
          title="Accéder au suivi des enregistrements"
        >
          <span className="text-orange-500 text-base">🛡️</span>
          <span className="text-sm font-bold tracking-tight text-slate-800">
            Participants
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-xs font-extrabold">
            {totalInscrits}
          </span>
        </a>
      </div>
      <HeroHeader />

      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border-t-[6px] border-orange-500 mb-6">
        <div className="p-5 sm:p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Nom <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">👤</span>
                <input
                  type="text"
                  required
                  placeholder="KOUASSI"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base uppercase focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Prénoms <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">👤</span>
                <input
                  type="text"
                  required
                  placeholder="Jean-Marc"
                  value={formData.prenoms}
                  onChange={(e) => setFormData({ ...formData, prenoms: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Société <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">🏢</span>
                <input
                  type="text"
                  required
                  placeholder="Nom de votre société"
                  value={formData.societe}
                  onChange={(e) => setFormData({ ...formData, societe: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Fonction <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">💼</span>
                <input
                  type="text"
                  required
                  placeholder="Directeur Commercial"
                  value={formData.fonction}
                  onChange={(e) => setFormData({ ...formData, fonction: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Contact <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">📞</span>
                <input
                  type="tel"
                  required
                  placeholder="(+225) 07 00 00 00 00"
                  value={formData.contact}
                  onChange={handlePhoneChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Email <span className="text-orange-600">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-base">✉️</span>
                <input
                  type="email"
                  required
                  placeholder="nom@societe.ci"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-start gap-3 pt-1 bg-slate-100/80 p-3.5 rounded-xl border border-slate-200">
              <input
                id="consentement"
                type="checkbox"
                required
                checked={formData.consentement}
                onChange={(e) => setFormData({ ...formData, consentement: e.target.checked })}
                className="mt-1 h-4 w-4 text-orange-600 rounded border-slate-300"
              />
              <label htmlFor="consentement" className="text-xs text-slate-600 leading-relaxed">
                Les informations recueillies font l'objet d'un traitement destiné uniquement à CIPREL, dans le cadre du suivi des réunions. Elles ne sont transmises ou cédées qu'aux entités concernées. <span className="text-orange-600">*</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 disabled:from-slate-400 text-white font-bold rounded-xl shadow-lg transition text-sm uppercase tracking-wider"
            >
              {loading ? 'Enregistrement en cours...' : 'Valider mon enregistrement'}
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-500 mt-4">
            CIPREL • Enregistrement en ligne • Salle Polyvalente
          </p>
        </div>
      </div>
    </div>
  );
}