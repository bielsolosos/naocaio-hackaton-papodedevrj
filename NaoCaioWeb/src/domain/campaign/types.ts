export interface CampaignSource {
  title: string;
  organization: string;
  url: string;
}

export interface CampaignWriteRequest {
  visibility: 'PUBLIC' | 'UNLISTED';
  slug: string;
  title: string;
  description: string;
  audience: string;
  organizerName: string;
  organizerFictional: boolean;
  estimatedMinutes: number;
  episodeSlugs: string[];
  sources: CampaignSource[];
  learningGoals: string[];
}

export interface Campaign extends CampaignWriteRequest {
  published: boolean;
  reviewed: boolean;
  joined?: boolean;
  inviteToken?: string;
}
