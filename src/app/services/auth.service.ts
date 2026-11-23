
import { Injectable } from '@angular/core';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    User as FirebaseUser

} from 'firebase/auth';

import {
    doc,
    setDoc,
    serverTimestamp,
    getDoc
} from 'firebase/firestore';

import { auth, db } from '../firebase.config';

import { User, RegistrationRole } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    async register(
        fullName: string,
        email: string,
        password: string,
        role: RegistrationRole
    ): Promise<void> {

        // 1. Create account in Firebase Authentication
        const credential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        // 2. Get the user's unique ID
        const uid = credential.user.uid;

        // 3. Prepare user data
        const userData = {
            uid: uid,
            fullName: fullName,
            email: email,
            role: role,
            status: 'pending',
            createdAt: serverTimestamp()
        };

        // 4. Save user data in Firestore
        await setDoc(doc(db, 'Users', uid), userData);
    }

    async login(
        email: string,
        password: string
    ): Promise<User> {

        const credential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        const uid = credential.user.uid;

        const userData = await this.getUserData(uid);

        if (!userData) {
            await signOut(auth);
            throw new Error('User data not found.');
        }

        if (userData.status === 'deactivated') {
            await signOut(auth);
            throw new Error('Your account has been deactivated.');
        }

        return userData;
    }
    async logout(): Promise<void> {
        await signOut(auth);
    }
    async getUserData(uid: string): Promise<User | null> {

        const userDoc = await getDoc(doc(db, 'Users', uid));

        if (userDoc.exists()) {
            return userDoc.data() as User;
        }

        return null;
    }

    onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
        return onAuthStateChanged(auth, callback);
    }
}

