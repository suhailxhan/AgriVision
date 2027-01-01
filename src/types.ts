export type UserRole = 'farmer' | 'agronomist' | 'organic_grower';

export type AppView =
  | 'landing'
  | 'dashboard'
  | 'advisory-new'
  | 'advisory-detail'
  | 'pesticide-guide'
  | 'organic'
  | 'knowledge'
  | 'farm'
  | 'history'
  | 'saved'
  | 'settings'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'contact';

export interface CropEntry {
  name: string;
  stage: string;
  area?: string;
}

export interface FarmProfile {
  name: string;
  region: string;
  size: string;
  sizeUnit: 'acres' | 'hectares';
  crops: string[];
  cropEntries: CropEntry[];
  soilType: string;
  language: string;
  notificationsEnabled: boolean;
}

export interface PesticideRecommendation {
  name: string;
  type: string;
  labelStatus: string;
  ppe: string[];
  phiDays: number | string;
  reEntryHours: number;
}

export interface AdvisoryAnalysis {
  summary: string;
  possibleCauses: string[];
  nonChemicalSteps: string[];
  pesticideRecommendations: PesticideRecommendation[];
  safetyReminder: string;
  sourceMetadata: string;
}

export type AdvisoryStatus = 'open' | 'reviewed' | 'archived';

export interface AdvisoryRecord {
  id: string;
  ownerId: string;
  createdAt: string;
  updatedAt?: string;
  crop: string;
  stage?: string;
  symptoms: string;
  region?: string;
  notes?: string;
  status: AdvisoryStatus;
  analysis: AdvisoryAnalysis;
}

export interface PesticideItem {
  id: string;
  name: string;
  category: string;
  verifiedStatus: string;
  activeIngredient: string;
  approvedCrops: string[];
  targetPests: string[];
  registrationNumber: string;
  source: string;
  verificationDate: string;
  safetySummary: string;
  ppe: string[];
  phiDays: number;
  reEntryHours: number;
  labelSourceUrl: string;
  imageUrl: string;
}

export interface OrganicPractice {
  id: string;
  title: string;
  category: string;
  readTime: string;
  level: string;
  summary: string;
  content: string;
  imageUrl: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  category: string;
  readTime: string;
  author: string;
  date: string;
  summary: string;
  content: string;
  imageUrl: string;
}

export type FeedbackTargetType = 'advisory' | 'pesticide' | 'organic' | 'article' | 'general';

export interface FeedbackReport {
  id: string;
  ownerId: string;
  targetType: FeedbackTargetType;
  targetId: string;
  message: string;
  status: 'submitted' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface SavedItemRecord {
  id: string;
  itemType: 'organic' | 'article' | 'pesticide' | 'advisory';
  itemId: string;
  title: string;
  createdAt: string;
}

export interface DemoAccountSeed {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  tagline: string;
  avatarInitials: string;
  farm: FarmProfile;
  advisories: AdvisoryRecord[];
  savedItems: SavedItemRecord[];
  completedIds: string[];
  feedbackReports: FeedbackReport[];
}

export interface AuthSession {
  mode: 'demo' | 'firebase';
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  demoAccountId?: string;
}
