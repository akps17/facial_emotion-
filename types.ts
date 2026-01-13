
export interface FaceAnalysis {
  faceDetected: boolean;
  confidence: number;
  attributes: {
    emotion: string;
    ageRange: string;
    gender: string;
    accessories: string[];
    expression: string;
  };
  landmarks: {
    eyes: string;
    nose: string;
    mouth: string;
  };
  description: string;
  id?: string;
  timestamp: number;
  imageUrl?: string;
}

export interface RegisteredProfile {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  timestamp: number;
}

export enum AppStatus {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
