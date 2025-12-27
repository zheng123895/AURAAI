
export enum AppMode {
  HOME = 'HOME',
  HAIR = 'HAIR',
  SKIN = 'SKIN',
  FORTUNE = 'FORTUNE',
  HAIRSTYLE = 'HAIRSTYLE',
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  CAPTURING = 'CAPTURING',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
}

export type Language = 'zh' | 'en';

export interface UserContext {
  birthDate?: string;
  location?: string;
  coords?: {
    latitude: number;
    longitude: number;
  };
}

export interface AnalysisResult {
  markdown: string;
  type: AppMode;
}
