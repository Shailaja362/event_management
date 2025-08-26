export interface LoginResponse {
  access: string;
  refresh: string;
  user: {
    id: string;
    name: string;
    role: 'admin' | 'user';
  };
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'user';
}

export interface UserItem {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
}
