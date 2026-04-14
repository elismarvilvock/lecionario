export type ReadingType = 'daily' | 'service';
export type Translation = 'ARA' | 'NAA' | 'NTLH';

export interface ReadingReference {
  title: string;
  reference: string;
}

export interface ReadingWithText extends ReadingReference {
  text: string;
}

export interface LiturgicalReading {
  date: string;
  season: string;
  type: ReadingType;
  references: ReadingReference[];
}
