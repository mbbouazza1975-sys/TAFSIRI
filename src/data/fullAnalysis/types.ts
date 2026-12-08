// Analyse complète d'une sourate — chargée à la demande (un fichier par sourate).
// Chaque élément porte sa source et un niveau de certitude.

export type Certitude = 'Certain' | 'Probable' | 'À vérifier';

export interface ChamelierEntry {
  verse: number;
  arabic: string;
  translit: string;
  root: string;
  rootMeaning: string;
  sourceQuote?: string;
  source: string;
  desertImage: string;
  verseMeaning: string;
  memoryImage: string;
  certainty: Certitude;
}

export interface InterpretationView {
  view: string;
  heldBy: string;
  source: string;
  arabicQuote?: string;
  certainty: Certitude;
}

export interface InterpretationItem {
  verses: string;
  question: string;
  views: InterpretationView[];
  preferredBy?: string | null;
}

export interface HadithItem {
  topic: string;
  textFr: string;
  narrator: string;
  reference: string;
  url?: string;
  grade: string;
  certainty: Certitude;
}

export interface AujourdhuiPoint {
  titre: string;
  versets: string;
  texte: string;
}

export interface FullAnalysis {
  surahId: number;
  nameFr: string;
  nameAr: string;
  updatedOn: string;
  contexte: { resume: string; points: { text: string; source: string; certainty: Certitude }[] };
  chamelier: ChamelierEntry[];
  interpretations: InterpretationItem[];
  hadiths: HadithItem[];
  aujourdhui: { intro: string; points: AujourdhuiPoint[]; pratique: string[] };
  sources: string[];
  avertissement: string;
}
