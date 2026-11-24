import { Injectable } from '@angular/core';

import {
    collection,
    getDocs
} from 'firebase/firestore';

import { db } from '../firebase.config';

@Injectable({
    providedIn: 'root'
})
export class AdminService {

    async getCoursesCount(): Promise<number> {
        const coursesCollection = collection(db, 'Courses');

        const snapshot = await getDocs(coursesCollection);

        return snapshot.size;
    }
}