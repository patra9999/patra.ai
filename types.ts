
export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  author: string;
  aspectRatio: string;
  isPublished: boolean;
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface GenerationConfig {
  aspectRatio: AspectRatio;
}
