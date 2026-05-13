export type UserRole = 'GVCN' | 'GVPT' | 'ADMIN';
export type MaterialType = 'video' | 'pdf' | 'game' | 'flashcard';
export type DevelopmentField = 'cognitive' | 'language' | 'aesthetic' | 'life_skills';

export const FIELD_LABELS: Record<DevelopmentField, string> = {
  cognitive: 'Phát triển nhận thức',
  language: 'Phát triển ngôn ngữ',
  aesthetic: 'Phát triển thẩm mỹ',
  life_skills: 'Giáo dục kỹ năng sống'
};

export interface User {
  uid: string;
  username: string;
  fullName: string;
  role: UserRole;
  classId: string;
  schoolName: string;
  avatar?: string;
  className?: string; // Derived joined data
}

export interface ClassInfo {
  id: string;
  name: string;
  level: 'Nhà trẻ' | 'Mầm' | 'Chồi' | 'Lá';
}

export interface LearningMaterial {
  id: string;
  title: string;
  description: string;
  type: MaterialType;
  developmentField: DevelopmentField;
  thumbnail: string;
  url: string;
  classLevels: string[];
  topic: string;
  createdAt: string;
  viewCount: number;
  saveCount: number;
  isSaved?: boolean; // UI state
}

export interface SavedMaterial {
  id: string;
  userId: string;
  materialId: string;
  savedAt: string;
}

export interface ViewingHistory {
  id: string;
  userId: string;
  materialId: string;
  viewedAt: string;
}
