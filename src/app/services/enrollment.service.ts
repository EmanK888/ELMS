import { Injectable } from '@angular/core';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where
} from 'firebase/firestore';

import { db } from '../firebase.config';

import { Course } from '../models/course.model';
import { Enrollment } from '../models/enrollment.model';
import { User } from '../models/user.model';

/**
 * Owner (write access): Enrollments collection.
 * Read-only access: Users (P1) and Courses (P2).
 */
@Injectable({
  providedIn: 'root',
})
export class EnrollmentService {
  // A deterministic id makes a duplicate enrollment impossible:
  // enrolling the same student in the same course twice writes the same document.
  private buildId(studentId: string, courseId: string): string {
    return `${studentId}_${courseId}`;
  }

  async enroll(studentId: string, courseId: string): Promise<void> {
    const id = this.buildId(studentId, courseId);

    // The id is the document name and is also stored as a field.
    await setDoc(doc(db, 'Enrollments', id), { id, studentId, courseId });
  }

  async unenroll(enrollmentId: string): Promise<void> {
    await deleteDoc(doc(db, 'Enrollments', enrollmentId));
  }

  async getAllEnrollments(): Promise<Enrollment[]> {
    const snapshot = await getDocs(collection(db, 'Enrollments'));

    return snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    } as Enrollment));
  }

  async getEnrollmentsByStudent(studentId: string): Promise<Enrollment[]> {
    const q = query(
      collection(db, 'Enrollments'),
      where('studentId', '==', studentId)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    } as Enrollment));
  }

  async getEnrollmentsByCourse(courseId: string): Promise<Enrollment[]> {
    const q = query(
      collection(db, 'Enrollments'),
      where('courseId', '==', courseId)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    } as Enrollment));
  }

  // Courses a student is enrolled in.
  // Firestore rules let students read ACTIVE courses only, and a rule is not a filter:
  // a list query must itself filter on status == 'active', otherwise Firestore
  // rejects the whole query with "Missing or insufficient permissions".
  async getStudentCourses(studentId: string): Promise<Course[]> {
    const [enrollments, coursesSnapshot] = await Promise.all([
      this.getEnrollmentsByStudent(studentId),
      getDocs(query(collection(db, 'Courses'), where('status', '==', 'active')))
    ]);

    const enrolledCourseIds = new Set(enrollments.map(e => e.courseId));

    return coursesSnapshot.docs
      .map(d => ({
        id: d.id,
        ...d.data()
      } as Course))
      .filter(course => enrolledCourseIds.has(course.id));
  }

  // READ-ONLY query on Users (owned by P1).
  // TODO: replace with P1's method once UserManagement exposes one.
  async getStudents(): Promise<User[]> {
    const q = query(
      collection(db, 'Users'),
      where('role', '==', 'student')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(d => d.data() as User);
  }
}
