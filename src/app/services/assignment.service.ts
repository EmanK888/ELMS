import { Injectable } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where
} from 'firebase/firestore';

import { db } from '../firebase.config';

import { Assignment } from '../models/assignment.model';

// Firestore allows at most 30 values in an `in` query.
const IN_QUERY_LIMIT = 30;

/**
 * Owner (write access): Assignments collection.
 * P4 (Submissions & Grading) only reads from it.
 */
@Injectable({
  providedIn: 'root',
})
export class AssignmentService {
  private sortByDeadline(assignments: Assignment[]): Assignment[] {
    return [...assignments].sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  async getAssignmentsByCourse(courseId: string): Promise<Assignment[]> {
    const q = query(
      collection(db, 'Assignments'),
      where('courseId', '==', courseId)
    );
    const snapshot = await getDocs(q);

    return this.sortByDeadline(
      snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as Assignment))
    );
  }

  // Used by P4 to list the assignments of all the courses a student is enrolled in.
  async getAssignmentsByCourses(courseIds: string[]): Promise<Assignment[]> {
    if (courseIds.length === 0) {
      return [];
    }

    const chunks: string[][] = [];
    for (let i = 0; i < courseIds.length; i += IN_QUERY_LIMIT) {
      chunks.push(courseIds.slice(i, i + IN_QUERY_LIMIT));
    }

    const snapshots = await Promise.all(
      chunks.map(chunk =>
        getDocs(query(collection(db, 'Assignments'), where('courseId', 'in', chunk)))
      )
    );

    return this.sortByDeadline(
      snapshots.flatMap(snapshot =>
        snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        } as Assignment))
      )
    );
  }

  async addAssignment(assignment: Omit<Assignment, 'id'>): Promise<void> {
    await addDoc(collection(db, 'Assignments'), assignment);
  }

  async updateAssignment(
    id: string,
    data: Partial<Omit<Assignment, 'id' | 'courseId'>>
  ): Promise<void> {
    await updateDoc(doc(db, 'Assignments', id), data);
  }

  async deleteAssignment(id: string): Promise<void> {
    await deleteDoc(doc(db, 'Assignments', id));
  }
}
