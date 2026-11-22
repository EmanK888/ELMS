export type UserRole = 'student' | 'instructor' | 'admin';

export type UserStatus = 'pending' | 'active' | 'deactivated';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
}