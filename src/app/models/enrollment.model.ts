export interface Enrollment {
  id: string;        // Firestore document id: `${studentId}_${courseId}`
  studentId: string; // Users.uid (owned by P1)
  courseId: string;  // Courses.id (owned by P2)
}
