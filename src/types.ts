export type FontType = 'sans' | 'cursive-scholastic';
export type PaperPattern = 'lined' | 'grid' | 'slanted' | 'blank';

export interface KeyConfig {
  lower: string;
  upper: string;
  italicLower: string; // Shows how the letter looks in italics/cursive
  italicUpper: string; 
}

export interface DrawingStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
}
