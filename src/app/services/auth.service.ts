
import { Injectable } from '@angular/core';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    deleteUser,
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

        const credential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        const uid = credential.user.uid;

        const userData = {
            uid,
            fullName,
            email,
            role,
            status: 'pending',
            createdAt: serverTimestamp()
        };

        try {
            await setDoc(doc(db, 'Users', uid), userData);
        } catch (error) {
            await deleteUser(credential.user);
            throw error;
        }
    }


    async login(
        email: string,
        password: string
    ): Promise<User> {

        console.time('1. Firebase Authentication');

        const credential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        console.timeEnd('1. Firebase Authentication');

        const uid = credential.user.uid;

        console.time('2. Firestore User Data');

        const userData = await this.getUserData(uid);

        console.timeEnd('2. Firestore User Data');

        if (!userData) {
            console.time('3. Sign Out');
            await signOut(auth);
            console.timeEnd('3. Sign Out');

            throw new Error('User data not found.');
        }

        if (userData.status === 'deactivated') {
            console.time('3. Sign Out');
            await signOut(auth);
            console.timeEnd('3. Sign Out');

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

    async getCurrentUserProfile(): Promise<User | null> {
        const firebaseUser = await new Promise<FirebaseUser | null>((resolve) => {
            const unsubscribe = onAuthStateChanged(auth, (user) => {
                unsubscribe();
                resolve(user);
            });
        });

        if (!firebaseUser) {
            return null;
        }

        const user = await this.getUserData(firebaseUser.uid);

        if (!user || user.status === 'deactivated') {
            await signOut(auth);
            return null;
        }

        return user;
    }

    onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
        return onAuthStateChanged(auth, callback);
    }
}

