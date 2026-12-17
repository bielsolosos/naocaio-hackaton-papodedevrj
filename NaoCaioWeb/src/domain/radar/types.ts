import type { TriggerType } from '../episode/types';

export type SourceStatus = 'ONLINE' | 'CACHE' | 'CURATED_FALLBACK' | 'UNAVAILABLE';

export interface RadarTopic {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  sourceStatus: SourceStatus;
  detectedTriggers: TriggerType[];
  summary: string;
}
