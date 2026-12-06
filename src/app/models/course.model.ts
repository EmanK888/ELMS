export type CourseStatus = 'active' | 'archived';

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  status: CourseStatus;
}
