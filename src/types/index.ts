export interface User {
  id: string;
  email: string;
  telegramToken?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Price {
  id: string;
  date: string;
  provider: string;
  tariffType: string;
  costPerKwh: number;
}

export interface BestOffer extends Price {
  estimatedMonthly: number;
  savings: number;
}
