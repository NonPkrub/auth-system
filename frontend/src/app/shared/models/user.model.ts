export interface User {
  id: number;
  username: string;
}

export interface AuthResponse {
  token: string;
  username: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  confirm_password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}
