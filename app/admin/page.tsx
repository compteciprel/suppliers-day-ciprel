'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Mot de passe d'accès à la feuille de présence
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'CIPREL2026';

interface Visiteur {
  id: number;
  numero_enregistrement?: string;
  nom: string;
  prenoms: string;
  societe: string;
  fonction: string;
  contact: string;
  email: string;
  created_at?: string;
}

export default function AdminSuppliersDay() {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [visiteurs, setVisiteurs] = useState<Visiteur[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('sd_admin_auth') === 'true') {
      setAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSWORD) {
      sessionStorage.setItem('sd_admin_auth', 'true');
      setAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('sd_admin_auth');
    setAuthenticated(false);
    setPasswordInput('');
  };

  const fetchVisiteurs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('visiteurs_suppliers_day')
      .select('*')
      .order('id', { ascending: true });

    if (!error && data) {
      setVisiteurs(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authenticated) return;
    fetchVisiteurs();
    const interval = setInterval(fetchVisiteurs, 15000);
    return () => clearInterval(interval);
  }, [authenticated]);

  const formatDateTime = (iso?: string) => {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  };

  const formatRegNumber = (v: Visiteur) =>
    v.numero_enregistrement || `SD-2026-${String(v.id).padStart(3, '0')}`;

  const filtered = visiteurs.filter((v) => {
    const q = search.toLowerCase();
    return (
      v.nom?.toLowerCase().includes(q) ||
      v.prenoms?.toLowerCase().includes(q) ||
      v.societe?.toLowerCase().includes(q) ||
      v.fonction?.toLowerCase().includes(q) ||
      formatRegNumber(v).toLowerCase().includes(q)
    );
  });

  const uniqueSocietes = new Set(
    visiteurs.map((v) => v.societe?.trim().toUpperCase()).filter(Boolean)
  ).size;

  const exportCSV = () => {
    const headers = [
      'N° Enregistrement',
      'Date et Heure (GMT)',
      'Nom',
      'Prénoms',
      'Société',
      'Fonction',
      'Contact',
      'Email',
    ];
    const rows = filtered.map((v) => [
      formatRegNumber(v),
      formatDateTime(v.created_at),
      v.nom || '',
      v.prenoms || '',
      v.societe || '',
      v.fonction || '',
      v.contact || '',
      v.email || '',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Feuille_Presence_Suppliers_Day_CIPREL_11_12_2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Écran de verrouillage par mot de passe
  if (!authenticated) {
    return (
      <div className="notranslate min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border-t-8 border-orange-500">
          <div className="flex justify-center mb-4">
            <img
              src="/logo-ciprel.png"
              alt="CIPREL"
              className="h-20 object-contain"
            />
          </div>
          <div className="text-center mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-extrabold uppercase tracking-wider mb-2">
              Accès réservé • Organisation
            </span>
            <h1 className="text-2xl font-black text-slate-900">
              Feuille de Présence
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Suppliers Day CIPREL • 11 Décembre 2026
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                Mot de passe administrateur
              </label>
              <input
                type="password"
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError(false);
                }}
                placeholder="Entrez le mot de passe..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {authError && (
                <p className="text-xs font-bold text-red-600 mt-2">
                  Mot de passe incorrect. Veuillez réessayer.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl shadow-lg uppercase tracking-wider text-sm transition cursor-pointer"
            >
              Déverrouiller l'accès
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-orange-600 transition"
            >
              ← Retour au formulaire d'enregistrement
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="notranslate min-h-screen bg-slate-100 py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-6 md:p-8 print:shadow-none print:border-none">
        {/* En-tête qualité */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-slate-900 pb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
              CIPREL • IMPRIMÉ SPÉCIFIQUE POUR LA GESTION DES ENREGISTREMENTS
            </p>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
              FEUILLE DE PRÉSENCE — SUPPLIERS DAY
            </h1>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-semibold text-slate-600 mt-2">
              <span>
                <strong className="text-slate-900">Date :</strong> 11-12-2026
              </span>
              <span>
                <strong className="text-slate-900">Lieu :</strong> CIPREL / Salle Polyvalente
              </span>
              <span>
                <strong className="text-slate-900">Organisé par :</strong> CIPREL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-center">
              <div className="text-2xl font-black text-slate-900">
                {visiteurs.length}
              </div>
              <div className="text-[11px] font-bold uppercase text-slate-500">
                Participants
              </div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-3 text-center">
              <div className="text-2xl font-black text-emerald-700">
                {uniqueSocietes}
              </div>
              <div className="text-[11px] font-bold uppercase text-emerald-700">
                Sociétés
              </div>
            </div>
          </div>
        </div>

        {/* Barre de recherche et boutons d'action */}
        <div className="my-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 print:hidden">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par N°, nom, prénoms ou société..."
            className="w-full md:w-96 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchVisiteurs}
              className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              🔄 Actualiser
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow transition cursor-pointer"
            >
              🖨️ Imprimer / PDF Qualité
            </button>
            <button
              onClick={exportCSV}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition cursor-pointer"
            >
              📥 Exporter CSV
            </button>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition cursor-pointer"
              title="Verrouiller l'accès"
            >
              🔒 Verrouiller
            </button>
          </div>
        </div>

        {/* Tableau des enregistrements */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="py-3 px-3 font-extrabold border border-slate-700">N°</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Date & Heure</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Nom</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Prénoms</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Société</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Fonction</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Contact</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700">Email</th>
                <th className="py-3 px-3 font-extrabold border border-slate-700 text-center">Accueil</th>
              </tr>
            </thead>
            <tbody>
              {loading && visiteurs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    Chargement des enregistrements...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    Aucun participant enregistré pour le moment.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id} className="even:bg-slate-50 hover:bg-orange-50/40">
                    <td className="py-2.5 px-3 font-mono font-bold text-orange-700 border border-slate-300 whitespace-nowrap">
                      {formatRegNumber(v)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 border border-slate-300 whitespace-nowrap">
                      {formatDateTime(v.created_at)}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900 border border-slate-300">
                      {v.nom}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 border border-slate-300">
                      {v.prenoms}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 border border-slate-300">
                      {v.societe}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 border border-slate-300">
                      {v.fonction}
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 border border-slate-300 whitespace-nowrap">
                      {v.contact}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 border border-slate-300">
                      {v.email}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-700 border border-slate-300">
                      ✓
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pied de page qualité */}
        <div className="mt-4 flex flex-col sm:flex-row justify-between text-[11px] text-slate-500 gap-2">
          <span>SYS IS 05 02-03 : Feuille de présence rattachée PO 05 : Revue d'activité</span>
          <span>Applicable à compter du 01/10/2021</span>
        </div>
      </div>
    </div>
  );
}