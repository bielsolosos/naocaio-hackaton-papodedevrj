import type { RadarTopic } from './types';

export interface RadarRepository {
  listTrendingTopics(): RadarTopic[];
}
