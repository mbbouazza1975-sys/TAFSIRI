import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, BookOpen, Compass, Scale, ScrollText, Sun, Library, Loader2 } from 'lucide-react';
import { loadFullAnalysis, FULL_ANALYSIS_READY } from '../data/fullAnalysis';
import type { FullAnalysis, Certitude } from '../data/fullAnalysis/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  surahId: number;
  surahName: string;
}

type Section = 'aujourdhui' | 'chamelier' | 'interpretations' | 'hadiths' | 'contexte' | 'sources';

const SECTIONS: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: 'aujourdhui', label: 'Pour aujourd’hui', icon: <Sun className="w-4 h-4" /> },
  { id: 'chamelier', label: 'Dictionnaire du chamelier', icon: <Compass className="w-4 h-4" /> },
  { id: 'interpretations', label: 'Interprétations', icon: <Scale className="w-4 h-4" /> },
  { id: 'hadiths', label: 'Hadiths', icon: <ScrollText className="w-4 h-4" /> },
  { id: 'contexte', label: 'Contexte', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'sources', label: 'Sources', icon: <Library className="w-4 h-4" /> },
];

const certStyle: Record<Certitude, string> = {
  'Certain': 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  'Probable': 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  'À vérifier': 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
};

const Badge: React.FC<{ c: Certitude }> = ({ c }) => (
  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${certStyle[c] || certStyle['À vérifier']}`}>{c}</span>
);

const card = 'p-4 rounded-2xl bg-white dark:bg-[#16261E] border border-stone-200 dark:border-stone-800 space-y-2';
const small = 'text-[11px] text-stone-500 dark:text-stone-400';

export const hasFullAnalysis = (surahId: number) => FULL_ANALYSIS_READY.includes(surahId);

export const FullAnalysisModal: React.FC<Props> = ({ isOpen, onClose, surahId, surahName }) => {
  const [data, setData] = useState<FullAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [section, setSection] = useState<Section>('aujourdhui');
  const [verseFilter, setVerseFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    setLoading(true);
    setSection('aujourdhui');
    setVerseFilter('all');
    loadFullAnalysis(surahId)
      .then(d => { if (alive) setData(d); })
      .catch(() => { if (alive) setData(null); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [isOpen, surahId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const verses: number[] = data ? Array.from(new Set<number>(data.chamelier.map(e => e.verse))).sort((a, b) => a - b) : [];

  // Rendu dans <body> : la fenêtre passe au-dessus de la barre de navigation fixe.
  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-stretch sm:items-center justify-center sm:p-4 bg-black/60" onClick={onClose}>
      <div
        className="relative w-full sm:max-w-3xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col bg-[#FAF6EC] dark:bg-[#121E18] text-[#14332A] dark:text-[#FAF6EC] sm:rounded-3xl border border-[#C9A24B]/40 shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Analyse complète de la sourate ${surahName}`}
      >
        {/* En-tête */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-[#C9A24B]/20 bg-white/80 dark:bg-[#16261E]/90 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold leading-tight">Analyse complète · {surahName}</h2>
            {data && <p className="arabic text-lg leading-snug" dir="rtl" lang="ar">{data.nameAr}</p>}
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-stone-500 hover:bg-stone-200/60 dark:hover:bg-stone-800/60 shrink-0" aria-label="Fermer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rubriques (passent à la ligne sur téléphone, jamais cachées) */}
        <div className="px-3 py-2 sm:px-5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap gap-1.5">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                section === s.id
                  ? 'bg-[#14332A] text-[#FAF6EC] border-[#14332A] dark:bg-[#C9A24B] dark:text-[#121E18] dark:border-[#C9A24B]'
                  : 'bg-white dark:bg-[#16261E] border-stone-200 dark:border-stone-700'
              }`}
            >
              {s.icon}{s.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-16 text-stone-500"><Loader2 className="w-5 h-5 animate-spin" /> Chargement de l’analyse…</div>
          )}

          {!loading && !data && (
            <div className="text-center py-16 text-stone-500 dark:text-stone-400">
              <p className="font-semibold">L’analyse complète de cette sourate est en préparation.</p>
              <p className="text-xs mt-1">Chaque analyse est vérifiée source par source avant d’être publiée.</p>
            </div>
          )}

          {!loading && data && section === 'aujourdhui' && (
            <>
              <div className={card}>
                <h3 className="font-extrabold text-[#8a5a22] dark:text-[#E6BE65]">Que nous dit Allah, à notre époque, à travers cette sourate ?</h3>
                <p className="text-sm leading-relaxed">{data.aujourdhui.intro}</p>
              </div>
              {data.aujourdhui.points.map((p, i) => (
                <div key={i} className={card}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-bold">{i + 1}. {p.titre}</h4>
                    <span className={small}>v. {p.versets}</span>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-line">{p.texte}</p>
                </div>
              ))}
              {data.aujourdhui.pratique.length > 0 && (
                <div className={card}>
                  <h4 className="font-bold">En pratique cette semaine</h4>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {data.aujourdhui.pratique.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              )}
              <p className={small}>Réflexion rédigée à partir du texte coranique, des exégètes et des hadiths cités dans les autres rubriques. Elle ne remplace pas l’avis d’un savant.</p>
            </>
          )}

          {!loading && data && section === 'chamelier' && (
            <>
              <p className="text-sm">Le sens concret des mots, tel que le vivaient les Arabes du désert, puis leur sens dans le verset. Une image n’est donnée que si un dictionnaire classique l’atteste.</p>
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => setVerseFilter('all')} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${verseFilter === 'all' ? 'bg-[#C9A24B] text-[#121E18] border-[#C9A24B]' : 'border-stone-300 dark:border-stone-700'}`}>Tous</button>
                {verses.map(v => (
                  <button key={v} onClick={() => setVerseFilter(v)} className={`px-2.5 py-1 rounded-full text-xs font-bold border ${verseFilter === v ? 'bg-[#C9A24B] text-[#121E18] border-[#C9A24B]' : 'border-stone-300 dark:border-stone-700'}`}>v. {v}</button>
                ))}
              </div>
              {data.chamelier.filter(e => verseFilter === 'all' || e.verse === verseFilter).map((e, i) => (
                <div key={i} className={card}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="arabic text-2xl" dir="rtl" lang="ar">{e.arabic}</span>
                    <div className="text-right">
                      <div className="text-sm font-bold">{e.translit}</div>
                      <div className={small}>v. {e.verse} · racine <span className="arabic" dir="rtl" lang="ar">{e.root}</span></div>
                    </div>
                  </div>
                  <p className="text-sm"><strong>Sens premier :</strong> {e.rootMeaning}</p>
                  <p className="text-sm"><strong>🐪 Au désert :</strong> {e.desertImage}</p>
                  <p className="text-sm"><strong>📖 Dans le verset :</strong> {e.verseMeaning}</p>
                  <p className="text-sm italic">💡 {e.memoryImage}</p>
                  {e.sourceQuote && <p className="arabic text-base bg-stone-100 dark:bg-stone-900/60 rounded-lg p-2" dir="rtl" lang="ar">{e.sourceQuote}</p>}
                  <div className="flex items-center justify-between gap-2"><span className={small}>{e.source}</span><Badge c={e.certainty} /></div>
                </div>
              ))}
            </>
          )}

          {!loading && data && section === 'interpretations' && (
            <>
              <p className="text-sm">Là où les exégètes ont compris un passage de plusieurs façons, voici leurs avis côte à côte.</p>
              {data.interpretations.map((it, i) => (
                <div key={i} className={card}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-bold">{it.question}</h4>
                    <span className={small}>v. {it.verses}</span>
                  </div>
                  <ol className="space-y-2">
                    {it.views.map((v, j) => (
                      <li key={j} className="border-l-4 border-[#C9A24B]/60 pl-3">
                        <p className="text-sm">{v.view}</p>
                        {v.arabicQuote && <p className="arabic text-base mt-1" dir="rtl" lang="ar">{v.arabicQuote}</p>}
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className={small}>{v.heldBy} — {v.source}</span><Badge c={v.certainty} />
                        </div>
                      </li>
                    ))}
                  </ol>
                  {it.preferredBy && <p className="text-xs font-semibold text-[#8a5a22] dark:text-[#E6BE65]">⚖️ {it.preferredBy}</p>}
                </div>
              ))}
            </>
          )}

          {!loading && data && section === 'hadiths' && (
            <>
              {data.hadiths.map((h, i) => (
                <div key={i} className={card}>
                  <h4 className="font-bold">{h.topic}</h4>
                  <p className="text-sm leading-relaxed">{h.textFr}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className={small}>
                      {h.narrator} · {h.url ? <a href={h.url} target="_blank" rel="noopener noreferrer" className="underline">{h.reference}</a> : h.reference} · {h.grade}
                    </span>
                    <Badge c={h.certainty} />
                  </div>
                </div>
              ))}
            </>
          )}

          {!loading && data && section === 'contexte' && (
            <>
              <div className={card}><p className="text-sm leading-relaxed">{data.contexte.resume}</p></div>
              {data.contexte.points.map((p, i) => (
                <div key={i} className={card}>
                  <p className="text-sm">{p.text}</p>
                  <div className="flex items-center justify-between gap-2"><span className={small}>{p.source}</span><Badge c={p.certainty} /></div>
                </div>
              ))}
            </>
          )}

          {!loading && data && section === 'sources' && (
            <>
              <div className={card}>
                <ul className="list-disc pl-5 text-sm space-y-1">{data.sources.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
              <div className={card}>
                <p className="text-xs">Niveaux : <Badge c="Certain" /> source primaire lue · <Badge c="Probable" /> source secondaire fiable · <Badge c="À vérifier" /> à confirmer.</p>
                <p className="text-xs">{data.avertissement}</p>
                <p className={small}>Mis à jour le {data.updatedOn}.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

// Carte d'accès à placer sur la page d'une sourate (une seule ligne à insérer).
export const FullAnalysisLauncher: React.FC<{ surahId: number; surahName: string }> = ({ surahId, surahName }) => {
  const [open, setOpen] = useState(false);
  const ready = hasFullAnalysis(surahId);
  if (!ready) return null; // carte affichée seulement quand l'analyse vérifiée existe
  return (
    <>
      <button
        type="button"
        onClick={() => ready && setOpen(true)}
        disabled={!ready}
        className={`w-full text-left rounded-2xl p-4 border transition-colors ${
          ready
            ? 'bg-[#14332A] text-[#FAF6EC] border-[#C9A24B]/60 hover:border-[#C9A24B] shadow-md'
            : 'bg-stone-100 dark:bg-stone-900/50 text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-800 cursor-default'
        }`}
      >
        <span className="flex items-center gap-2 text-sm font-black">
          <Library className="w-4 h-4 text-[#C9A24B]" /> Analyse complète de la sourate
        </span>
        <span className="block mt-1 text-xs font-semibold opacity-90">
          {ready
            ? 'Que nous dit Allah aujourd’hui · Dictionnaire du chamelier · Interprétations des exégètes · Hadiths'
            : 'En préparation — chaque analyse est vérifiée source par source avant publication.'}
        </span>
      </button>
      {ready && <FullAnalysisModal isOpen={open} onClose={() => setOpen(false)} surahId={surahId} surahName={surahName} />}
    </>
  );
};
