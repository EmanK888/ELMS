import { Injectable } from '@angular/core';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    updateDoc,
    where
} from 'firebase/firestore';

import { db } from '../firebase.config';
import { Submission } from '../models/submission.model';

@Injectable({
    providedIn: 'root'
})
export class SubmissionService {

    // Generate a unique ID for each student's submission per assignment.
    private buildSubmissionId(studentId: string, assignmentId: string): string {
        return `${studentId}_${assignmentId}`;
    }

    // Get all submissions belonging to a student.
    async getStudentSubmissions(studentId: string): Promise<Submission[]> {
        const q = query(
            collection(db, 'Submissions'),
            where('studentId', '==', studentId)
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
        } as Submission));
    }

    // Get all submissions for a specific assignment.
    async getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]> {
        const q = query(
            collection(db, 'Submissions'),
            where('assignmentId', '==', assignmentId)
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
        } as Submission));
    }

    // Submit an answer or update it before grading.
    async submitAssignment(
        studentId: string,
        assignmentId: string,
        answer: string
    ): Promise<void> {

        const id = this.buildSubmissionId(studentId, assignmentId);
        const submissionRef = doc(db, 'Submissions', id);

        const existingSubmission = await getDoc(submissionRef);

        if (existingSubmission.exists()) {
            const existingData = existingSubmission.data() as Submission;

            if (existingData.status === 'graded') {
                throw new Error('This submission has already been graded.');
            }

            await updateDoc(submissionRef, {
                answer,
                status: 'submitted'
            });

        } else {
            const submission: Submission = {
                id,
                assignmentId,
                studentId,
                answer,
                grade: null,
                feedback: '',
                status: 'submitted'
            };

            await setDoc(submissionRef, submission);
        }
    }

    // Grade a student's submission.
    async gradeSubmission(
        submissionId: string,
        grade: number,
        feedback: string
    ): Promise<void> {

        if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
            throw new Error('Grade must be between 0 and 100.');
        }

        await updateDoc(doc(db, 'Submissions', submissionId), {
            grade,
            feedback,
            status: 'graded'
        });
    }
}