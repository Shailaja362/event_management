export type Role = 'admin' | 'user';
export interface Session {
id: string;
name: string;
email: string;
role: Role;
}
