export type user_role = 'admin' | 'advisor' | 'cashier';

export type feature =
  | 'dashboard'
  | 'loans'
  | 'customers'
  | 'payments'
  | 'collaterals'
  | 'guarantee_types'
  | 'notifications'
  | 'reports'
  | 'users'
  | 'account';

export interface SessionProfile {
  id: number;
  ci: string;
  ci_ext: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  address: string | null;
}

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  role: user_role;
  profile: SessionProfile;
  permissions: feature[];
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface LoginResponse extends AuthTokens {
  user: SessionUser;
}

export interface ApiError {
  message: string;
  type: string;
  status: number;
  code?: string;
}
export interface InvitationInfo {
  email: string;
  role: user_role;
  expires_at: string;
}

export interface SignupRequest {
  token: string;
  first_name: string;
  last_name: string;
  ci: string;
  ci_ext: string;
  phone: string;
  address?: string;
  password: string;
}
