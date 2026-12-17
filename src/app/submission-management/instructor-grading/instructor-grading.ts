
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { AssignmentService } from '../../services/assignment.service';
import { SubmissionService } from '../../services/submission.service';

import { Course } from '../../models/course.model';
import { Assignment } from '../../models/assignment.model';
import { Submission } from '../../models/submission.model';

interface GradingItem {
    submission: Submission;
    studentName: string;
    grade: number | null;
    feedback: string;
}

@Component({
    selector: 'app-instructor-grading',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './instructor-grading.html',
    styleUrl: './instructor-grading.css'
})
export class InstructorGrading implements OnInit {
    courses: Course[] = [];
    assignments: Assignment[] = [];
    gradingItems: GradingItem[] = [];

    // Total submissions waiting for grading across all instructor courses
    awaitingGradingTotal = 0;

    selectedCourseId = '';
    selectedAssignmentId = '';

    loading = true;
    loadingAssignments = false;
    loadingSubmissions = false;
    saving = false;

    errorMessage = '';
    successMessage = '';

    constructor(
        private authService: AuthService,
        private courseService: CourseService,
        private assignmentService: AssignmentService,
        private submissionService: SubmissionService,
        private cdr: ChangeDetectorRef
    ) { }

    async ngOnInit(): Promise<void> {
        await this.loadCourses();
    }

    async loadCourses(): Promise<void> {
        this.loading = true;
        this.errorMessage = '';

        try {
            const user = await this.authService.getCurrentUserProfile();

            if (!user || user.role !== 'instructor') {
                this.errorMessage = 'Instructor information not found.';
                return;
            }

            // Load all courses belonging to the instructor
            this.courses = await this.courseService.getInstructorCourses(user.uid);

            // Calculate awaiting grading count across all courses
            await this.loadAwaitingGradingCount();

        } catch (error) {
            console.error('Error loading courses:', error);
            this.errorMessage = 'Unable to load your courses.';
        } finally {
            this.loading = false;
            this.cdr.detectChanges();
        }
    }

    async loadAwaitingGradingCount(): Promise<void> {
        this.awaitingGradingTotal = 0;

        try {
            // Load assignments from all instructor courses
            const assignmentGroups = await Promise.all(
                this.courses.map(course =>
                    this.assignmentService.getAssignmentsByCourse(course.id)
                )
            );

            const allAssignments = assignmentGroups.reduce(
                (all, current) => all.concat(current),
                [] as Assignment[]
            );

            // Load submissions for all assignments
            const submissionGroups = await Promise.all(
                allAssignments.map(assignment =>
                    this.submissionService.getSubmissionsByAssignment(assignment.id)
                )
            );

            const allSubmissions = submissionGroups.reduce(
                (all, current) => all.concat(current),
                [] as Submission[]
            );

            // Count only submissions that have not been graded yet
            this.awaitingGradingTotal = allSubmissions.filter(
                submission => submission.status === 'submitted'
            ).length;

        } catch (error) {
            console.error('Error loading awaiting grading count:', error);
        }

        this.cdr.detectChanges();
    }

    async onCourseChange(): Promise<void> {
        this.assignments = [];
        this.gradingItems = [];
        this.selectedAssignmentId = '';
        this.successMessage = '';
        this.errorMessage = '';

        if (!this.selectedCourseId) return;

        this.loadingAssignments = true;

        try {
            this.assignments =
                await this.assignmentService.getAssignmentsByCourse(
                    this.selectedCourseId
                );
        } catch (error) {
            console.error('Error loading assignments:', error);
            this.errorMessage = 'Unable to load assignments.';
        } finally {
            this.loadingAssignments = false;
            this.cdr.detectChanges();
        }
    }

    async onAssignmentChange(): Promise<void> {
        this.gradingItems = [];
        this.successMessage = '';
        this.errorMessage = '';

        if (!this.selectedAssignmentId) return;

        this.loadingSubmissions = true;

        try {
            const submissions =
                await this.submissionService.getSubmissionsByAssignment(
                    this.selectedAssignmentId
                );

            this.gradingItems = submissions.map(submission => ({
                submission,
                studentName: submission.studentId,
                grade: submission.grade,
                feedback: submission.feedback || ''
            }));

        } catch (error) {
            console.error('Error loading submissions:', error);
            this.errorMessage = 'Unable to load student submissions.';
        } finally {
            this.loadingSubmissions = false;
            this.cdr.detectChanges();
        }
    }

    // Keep the existing HTML binding, but return the global count
    get pendingGradingItems(): GradingItem[] {
        return this.gradingItems.filter(
            item => item.submission.status === 'submitted'
        );
    }

    get gradedItems(): GradingItem[] {
        return this.gradingItems.filter(
            item => item.submission.status === 'graded'
        );
    }
    get pendingGradingCount(): number {
        return this.awaitingGradingTotal;
    }

    async saveGrade(item: GradingItem): Promise<void> {
        if (this.saving) return;

        if (
            item.grade === null ||
            !Number.isFinite(Number(item.grade)) ||
            Number(item.grade) < 0 ||
            Number(item.grade) > 100
        ) {
            this.errorMessage = 'Grade must be between 0 and 100.';
            return;
        }

        this.saving = true;
        this.errorMessage = '';
        this.successMessage = '';

        try {
            await this.submissionService.gradeSubmission(
                item.submission.id,
                Number(item.grade),
                item.feedback.trim()
            );

            // Decrease the global count only when grading a pending submission
            if (item.submission.status === 'submitted') {
                this.awaitingGradingTotal = Math.max(
                    0,
                    this.awaitingGradingTotal - 1
                );
            }

            item.submission.grade = Number(item.grade);
            item.submission.feedback = item.feedback.trim();
            item.submission.status = 'graded';

            this.successMessage = 'Grade saved successfully!';

        } catch (error) {
            console.error('Error saving grade:', error);
            this.errorMessage = 'Unable to save grade. Please try again.';
        } finally {
            this.saving = false;
            this.cdr.detectChanges();
        }
    }
}
