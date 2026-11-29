export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  photoKey?: string;
  fallbackImage?: string;
}

export interface GalleryPhoto {
  id: string;
  photoKey?: string;
  fallbackImage?: string;
  caption: string;
  date: string;
}

export interface SpecialMoment {
  id: string;
  title: string;
  date: string;
  eventTag: string;
  message: string;
  photoKey?: string;
  fallbackImage?: string;
}

export interface ReasonItem {
  id: number;
  title: string;
  message: string;
}

export interface AnniversaryTexts {
  introHeadline: string;
  introButtonLabel: string;
  heroHeadline: string;
  husbandName: string;
  wifeName: string;
  anniversaryDate: string;
  heroSubtitle: string;
  loveLetterSalutation: string;
  loveLetterBody: string;
  loveLetterSignature: string;
  secretGiftPrompt: string;
  secretGiftTitle: string;
  secretGiftMessage: string;
  finalHeading: string;
  finalMessage: string;
  finalSignature: string;
}

export interface AnniversaryState {
  texts: AnniversaryTexts;
  heroPhotoKey?: string;
  finalPhotoKey?: string;
  timeline: TimelineEvent[];
  gallery: GalleryPhoto[];
  reasons: ReasonItem[];
  moments: SpecialMoment[];
}

export interface AudioMetadata {
  name: string;
  mimeType: string;
  updatedAt: number;
}
