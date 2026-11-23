import { Timestamp } from 'firebase/firestore';
export type UserRole = 'student' | 'instructor' | 'admin';
export type RegistrationRole = 'student' | 'instructor';
export type UserStatus = 'pending' | 'active' | 'deactivated';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Timestamp;
}