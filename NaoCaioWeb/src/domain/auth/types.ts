export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: string;
  totalSessions: number;
  completedSessions: number;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface SendOtpResponse {
  message: string;
  expiresInSeconds: number;
  cooldownSeconds: number;
  directLogin: boolean;
  tokens: TokenResponse | null;
}

export interface AuthConfig {
  otpEnabled: boolean;
  deliveryEnabled: boolean;
  deliveryProvider: string;
}
