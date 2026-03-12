
export enum UserRole {
  PARENT = 'PARENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface ChildBiodata {
  fullName: string;
  nickname: string;
  birthDate: string;
  diagnosis: string;
  allergies: string;
  specialNotes: string;
}

export interface Module {
  id: number;
  title: string;
  description: string;
  content: string;
  category: 'Pondasi' | 'Nutrisi' | 'Perilaku' | 'Spiritual' | 'Keluarga';
  verse?: {
    arabic: string;
    translation: string;
    reference: string;
  };
  keyTakeaway?: string;
  fullBody?: string; // Menampung isi materi lengkap dari PDF
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  category: string;
}

export interface SubstitutionItem {
  category: string;
  avoid: string[];
  replace: string[];
  notes?: string;
}

export interface DailyMenu {
  pagi: string;
  siang: string;
  sore: string;
  malam: string;
}

export interface RotationWeek {
  weekNumber: number;
  days: {
    [key: string]: DailyMenu;
  };
}

export interface JournalEntry {
  id: string;
  date: string;
  mealType: 'Pagi' | 'Snack Pagi' | 'Siang' | 'Snack Sore' | 'Malam';
  food: string;
  isCompliant: boolean;
  deviationReason?: string;
  behavior: string;
  physical: string;
  // Added properties to fix TS errors in DailyJournal.tsx
  nutrition?: {
    protein: string;
    carbs: string;
    fats: string;
  };
  recipeLink?: string;
  sleep?: {
    duration: string;
    quality: string;
    notes: string;
  };
}

export enum ViewState {
  HOME = 'HOME',
  LEARN = 'LEARN',
  TOOLS = 'TOOLS',
  ROTATION = 'ROTATION',
  SPIRITUAL = 'SPIRITUAL',
  LOGIN = 'LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  BIODATA = 'BIODATA',
  READ_MODULE = 'READ_MODULE'
}