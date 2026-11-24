
import { Injectable } from '@angular/core';

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';

import { db } from '../firebase.config';
import { User, UserRole, UserStatus } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {

  async getAllUsers(): Promise<User[]> {
    const usersCollection = collection(db, 'Users');
    const snapshot = await getDocs(usersCollection);

    return snapshot.docs.map(document => document.data() as User);
  }

  async updateUserStatus(uid: string, status: UserStatus): Promise<void> {
    const userRef = doc(db, 'Users', uid);

    await updateDoc(userRef, { status });
  }

  async updateUserRole(uid: string, role: UserRole): Promise<void> {
    const userRef = doc(db, 'Users', uid);

    await updateDoc(userRef, { role });
  }

  async deleteUser(uid: string): Promise<void> {
    const userRef = doc(db, 'Users', uid);

    await deleteDoc(userRef);
  }
}
