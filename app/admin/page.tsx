'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminSuppliersDay() {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const fetchVisitors = async () => {
    const { data } = await supabase
      .from('visiteurs_suppliers_day')
      .select('*')
      .order('numero_enregistrement', { ascending: true });
    if (data) setVisitors(data);
  };

  useEffect(() => {
    fetchVisitors();
    const interval = setInterval(fetchVisitors, 10000);
    return () => clearInterval(interval);
  }, []);

  const togglePresence = async (id: string, currentStatus: boolean) => {
    await supabase
      .from('visiteurs_suppliers_day')
      .update({ present: !currentStatus })
      .eq('id', id);
    fetchVisitors();
  };

  const formatDateFR = (isoString: string) => {
    const d = new Date(isoString);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  const formatRegNumber = (num: number) =>
    `SD-2026-${String(num).padStart(3, '0')}`;

  const exportCSV = () => {
    const meta = [
      'FEUILLE DE PRESENCE - SUPPLIERS DAY CIPREL',
      'Date : 11-12-2026;Lieu : CIPREL / Salle Polyvalente;Organise par : CIPREL;Ref : SYS IS 05 02-03',
      '',
    ];

    const headers = [
      'N° Enregistrement',
      'Nom',
      'Prénoms',
      'Société',
      'Fonction',
      'Contact',
      'Email',
      'Heure Enregistrement',
      'Badge Remis',
    ];

    const rows = visitors.map((v) => [
      `"${formatRegNumber(v.numero_enregistrement)}"`,
      `"${v.nom}"`,
      `"${v.prenoms}"`,
      `"${v.societe}"`,
      `"${v.fonction || ''}"`,
      `="${v.contact}"`,
      `"${v.email || ''}"`,
      `"${formatDateFR(v.created_at)}"`,
      v.present ? 'OUI' : 'NON',
    ]);

    const csvContent =
      '\uFEFF' + [...meta, headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Feuille_Presence_Suppliers_Day_11-12-2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const uniqueCompanies = new Set(visitors.map((v) => v.societe.toLowerCase().trim())).size;

  const filtered = visitors.filter(
    (v) =>
      v.nom.toLowerCase().includes(search.toLowerCase()) ||
      v.prenoms.toLowerCase().includes(search.toLowerCase()) ||
      v.societe.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 print:bg-white print:p-0">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6 print:shadow-none">
        <div className="border-b-2 border-slate-800 pb-4 mb-6 flex flex-col md:flex-row justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-orange-600 uppercase">
              CIPREL • Imprimé spécifique pour la gestion des enregistrements
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900">
              FEUILLE DE PRÉSENCE — SUPPLIERS DAY
            </h1>
            <div className="text-xs text-slate-600 mt-1 flex flex-wrap gap-4">
              <span><strong>Date :</strong> 11-12-2026</span>
              <span><strong>Lieu :</strong> CIPREL / Salle Polyvalente</span>
              <span><strong>Organisé par :</strong> CIPREL</span>
            </div>
          </div>

          <div className="flex gap-4 items-center print:hidden">
            <div className="bg-slate-100 px-4 py-2 rounded-lg text-center">
              <div className="text-xl font-extrabold text-slate-900">{visitors.length}</div>
              <div className="text-[11px] text-slate-500">Participants</div>
            </div>
            <div className="bg-slate-100 px-4 py-2 rounded-lg text-center">
              <div className="text-xl font-extrabold text-emerald-700">{uniqueCompanies}</div>
              <div className="text-[11px] text-slate-500">Sociétés</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-3 mb-4 print:hidden">
          <input
            type="text"
            placeholder="Rechercher par nom, prénoms ou société..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 border rounded-lg text-sm flex-1 md:max-w-md"
          />
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-lg"
            >
              Imprimer / PDF Qualité
            </button>
            <button
              onClick={exportCSV}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
            >
              Exporter CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm border border-slate-300">
            <thead>
              <tr className="bg-slate-800 text-white print:bg-slate-200 print:text-black">
                <th className="p-2.5 border border-slate-300 text-center">N°</th>
                <th className="p-2.5 border border-slate-300">Nom</th>
                <th className="p-2.5 border border-slate-300">Prénoms</th>
                <th className="p-2.5 border border-slate-300">Société</th>
                <th className="p-2.5 border border-slate-300">Fonction</th>
                <th className="p-2.5 border border-slate-300">Contact</th>
                <th className="p-2.5 border border-slate-300">Email</th>
                <th className="p-2.5 border border-slate-300 text-center print:hidden">Accueil</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="p-2.5 border border-slate-300 text-center font-mono text-xs font-bold">
                    {formatRegNumber(v.numero_enregistrement)}
                  </td>
                  <td className="p-2.5 border border-slate-300 font-bold text-slate-900">
                    {v.nom}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-slate-800">
                    {v.prenoms}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-slate-700">
                    {v.societe}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-slate-600">
                    {v.fonction}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-slate-700 whitespace-nowrap">
                    {v.contact}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-slate-600">
                    {v.email}
                  </td>
                  <td className="p-2.5 border border-slate-300 text-center print:hidden">
                    <button
                      onClick={() => togglePresence(v.id, v.present)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        v.present
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {v.present ? 'Présent' : 'Attente'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-[10px] text-slate-500 flex justify-between">
          <span>SYS IS 05 02-03 : Feuille de présence rattachée PO 05 : Revue d'activité</span>
          <span>Applicable à compter du 01/10/2021</span>
        </div>
      </div>
    </div>
  );
}
