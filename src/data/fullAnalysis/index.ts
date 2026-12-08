import type { FullAnalysis } from './types';

// Sourates dont l'analyse complète est prête (vérifiée). Les autres arrivent progressivement.
export const FULL_ANALYSIS_READY: number[] = [87];

// Chargement à la demande : le contenu n'est téléchargé que lorsque l'utilisateur ouvre l'analyse.
const LOADERS: Record<number, () => Promise<{ default: FullAnalysis }>> = {
  87: () => import('./s87'),
};

export async function loadFullAnalysis(surahId: number): Promise<FullAnalysis | null> {
  const loader = LOADERS[surahId];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
