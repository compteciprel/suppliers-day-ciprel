'use client';

import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function AfficheSuppliersDay() {
  const targetUrl = 'https://forms.cloud.microsoft/r/vNpqzhtBFR';
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  const downloadQrPng = () => {
    const svg = qrWrapperRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const size = 1000;
    canvas.width = size;
    canvas.height = size;

    img.onload = () => {
      if (!ctx) return;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 60, 60, size - 120, size - 120);
      const a = document.createElement('a');
      a.download = 'QR_Code_Questionnaire_Satisfaction_CIPREL.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="notranslate min-h-screen bg-slate-200 py-6 px-4 flex flex-col items-center print:min-h-0 print:h-[297mm] print:w-[210mm] print:bg-white print:p-0 print:m-0 print:overflow-hidden">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html,
          body {
            width: 210mm;
            height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Barre d'outils (masquée à l'impression) */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button
          onClick={() => window.print()}
          className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg text-sm uppercase tracking-wider transition cursor-pointer"
        >
          🖨️ Imprimer l'affiche A4 / Enregistrer en PDF
        </button>
        <button
          onClick={downloadQrPng}
          className="px-5 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-lg text-sm uppercase tracking-wider transition cursor-pointer"
        >
          ⬇️ Télécharger le QR Code seul (PNG HD)
        </button>
      </div>

      {/* Visuel Affiche A4 Portrait (210mm x 297mm exact) */}
      <div
        className="w-[210mm] h-[297mm] max-h-[297mm] bg-slate-900 bg-cover bg-center text-white shadow-2xl print:shadow-none flex flex-col justify-between overflow-hidden relative"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.86)), url('/bg-ciprel.jpg')",
        }}
      >
        {/* Liseré supérieur */}
        <div className="h-3 w-full shrink-0 bg-gradient-to-r from-emerald-600 via-orange-500 to-emerald-600" />

        {/* En-tête */}
        <div className="pt-5 px-10 text-center">
          <div className="flex justify-center mb-3">
            <img
              src="/logo-ciprel.png"
              alt="CIPREL Plus de 30 ans d'expérience"
              className="h-28 object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]"
            />
          </div>

          <div className="inline-block px-5 py-1 rounded-full bg-orange-950/90 border-2 border-orange-500 text-orange-400 text-xs font-extrabold uppercase tracking-widest mb-3 shadow">
            CIPREL • Plus de 30 ans d'expérience
          </div>

          <h1 className="text-5xl font-black tracking-tight text-white uppercase drop-shadow-lg">
            SUPPLIERS DAY
          </h1>

          <p className="text-xl font-bold text-orange-400 mt-1.5 drop-shadow">
            11 Décembre 2026 • Salle Polyvalente
          </p>

          <p className="text-sm font-medium text-slate-200 mt-0.5">
            Votre avis compte pour améliorer nos partenariats
          </p>
        </div>

        {/* Carte centrale blanche avec le QR Code */}
        <div className="my-auto px-12 flex flex-col items-center">
          <div className="bg-white text-slate-900 rounded-[2rem] p-6 shadow-2xl border-t-[8px] border-emerald-600 flex flex-col items-center max-w-md w-full">
            <span className="px-4 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-extrabold uppercase tracking-widest mb-2">
              Questionnaire de satisfaction
            </span>

            <h2 className="text-xl font-black text-slate-900 text-center leading-tight mb-4">
              Scannez ce QR Code pour évaluer l'événement
            </h2>

            <div
              ref={qrWrapperRef}
              className="p-3.5 bg-white rounded-2xl border-4 border-emerald-600 shadow-md"
            >
              <QRCodeSVG
                value={targetUrl}
                size={215}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="mt-4 text-center space-y-1 w-full">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Lien direct du questionnaire :
              </p>
              <p className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-300">
                forms.cloud.microsoft/r/vNpqzhtBFR
              </p>
            </div>
          </div>

          {/* 3 étapes visuelles */}
          <div className="grid grid-cols-3 gap-3.5 max-w-2xl w-full mt-5 text-center">
            <div className="bg-slate-900/75 border border-white/20 rounded-2xl p-3">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-full bg-orange-500 text-white text-sm font-black flex items-center justify-center shadow">
                1
              </div>
              <p className="text-xs font-extrabold uppercase text-orange-400">Scannez</p>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                Ouvrez l'appareil photo de votre téléphone
              </p>
            </div>
            <div className="bg-slate-900/75 border border-white/20 rounded-2xl p-3">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-full bg-orange-500 text-white text-sm font-black flex items-center justify-center shadow">
                2
              </div>
              <p className="text-xs font-extrabold uppercase text-orange-400">Évaluez</p>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                Répondez aux questions en 1 minute
              </p>
            </div>
            <div className="bg-slate-900/75 border border-white/20 rounded-2xl p-3">
              <div className="w-7 h-7 mx-auto mb-1.5 rounded-full bg-emerald-600 text-white text-sm font-black flex items-center justify-center shadow">
                3
              </div>
              <p className="text-xs font-extrabold uppercase text-emerald-400">Envoyez</p>
              <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">
                Partagez vos suggestions avec nos équipes
              </p>
            </div>
          </div>
        </div>

        {/* Bandeau inférieur */}
        <div className="shrink-0 bg-gradient-to-r from-orange-600 to-orange-500 py-3.5 px-8 text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-white">
            CIPREL • Compagnie Ivoirienne de Production d'Électricité • Zone Industrielle de Vridi
          </p>
        </div>
      </div>
    </div>
  );
}