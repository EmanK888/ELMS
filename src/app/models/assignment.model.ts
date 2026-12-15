export interface Assignment {
  id: string;          // Firestore document id
  courseId: string;    // Courses.id (owned by P2)
  title: string;
  description: string;
  deadline: string;    // ISO date string (yyyy-MM-dd), works with <input type="date"> and the date pipe
}
