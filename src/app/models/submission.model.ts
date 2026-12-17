export type SubmissionStatus = 'submitted' | 'graded';

export interface Submission {
    id: string;
    assignmentId: string;
    studentId: string;
    answer: string;
    grade: number | null;
    feedback: string;
    status: SubmissionStatus;
}