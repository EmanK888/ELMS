import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../services/auth.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { AssignmentService } from '../../services/assignment.service';
import { SubmissionService } from '../../services/submission.service';

import { Assignment } from '../../models/assignment.model';
import { Submission } from '../../models/submission.model';

interface AssignmentItem {
  assignment: Assignment;
  submission: Submission | null;
  status: 'Pending' | 'Submitted' | 'Graded';
}

@Component({
  selector: 'app-student-assignments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-assignments.html',
  styleUrl: './student-assignments.css'
})
export class StudentAssignments implements OnInit {

  assignments: AssignmentItem[] = [];

  submissionForms: Map<string, FormGroup> = new Map();

  loading = true;
  errorMessage = '';
  successMessage = '';
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private enrollmentService: EnrollmentService,
    private assignmentService: AssignmentService,
    private submissionService: SubmissionService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    await this.loadAssignments();
  }

  getSubmissionForm(assignmentId: string): FormGroup {
    return this.submissionForms.get(assignmentId)!;
  }

  async loadAssignments(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      const user = await this.authService.getCurrentUserProfile();

      if (!user || user.role !== 'student') {
        throw new Error('Unable to load student information.');
      }

      // Get student's enrolled courses
      const courses = await this.enrollmentService.getStudentCourses(user.uid);

      const courseIds = courses.map(course => course.id);

      // Get assignments from enrolled courses
      const assignments =
        await this.assignmentService.getAssignmentsByCourses(courseIds);

      // Get student's submissions
      const submissions =
        await this.submissionService.getStudentSubmissions(user.uid);

      // Match submissions with assignments
      const submissionMap = new Map(
        submissions.map(submission => [
          submission.assignmentId,
          submission
        ])
      );

      this.assignments = assignments.map(assignment => {

        const submission =
          submissionMap.get(assignment.id) || null;

        let status: 'Pending' | 'Submitted' | 'Graded' = 'Pending';

        if (submission?.status === 'graded') {
          status = 'Graded';
        } else if (submission?.status === 'submitted') {
          status = 'Submitted';
        }

        return {
          assignment,
          submission,
          status
        };
      });

      // Create form for each assignment
      this.submissionForms.clear();

      this.assignments.forEach(item => {
        this.submissionForms.set(
          item.assignment.id,
          this.fb.group({
            answer: [
              item.submission?.answer || '',
              [Validators.required, Validators.minLength(2)]
            ]
          })
        );
      });

    } catch (error) {
      console.error('Error loading assignments:', error);
      this.errorMessage =
        'Something went wrong while loading assignments. Please try again.';

    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  // Calculate progress percentage
  get progress(): number {

    if (this.assignments.length === 0) {
      return 0;
    }

    const submittedCount = this.assignments.filter(
      item => item.status !== 'Pending'
    ).length;

    return Math.round(
      (submittedCount / this.assignments.length) * 100
    );
  }

  // Count submitted and graded assignments
  get submittedCount(): number {
    return this.assignments.filter(
      item => item.status !== 'Pending'
    ).length;
  }

  async submitAnswer(item: AssignmentItem): Promise<void> {

    const form = this.getSubmissionForm(item.assignment.id);

    if (form.invalid || this.submitting) {
      form.markAllAsTouched();
      return;
    }

    if (item.status === 'Graded') {
      return;
    }

    const answer = String(form.value.answer ?? '').trim();

    if (answer.length < 2) {
      this.errorMessage =
        'Please enter an answer containing at least 2 characters.';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const user = await this.authService.getCurrentUserProfile();

      if (!user || user.role !== 'student') {
        throw new Error('Student information not found.');
      }

      await this.submissionService.submitAssignment(
        user.uid,
        item.assignment.id,
        answer
      );

      this.successMessage = 'Assignment submitted successfully!';

      // Reload assignments and update submission status
      await this.loadAssignments();

    } catch (error) {
      console.error('Error submitting assignment:', error);
      this.errorMessage =
        'Unable to submit assignment. Please try again.';

    } finally {
      this.submitting = false;
      this.cdr.detectChanges();
    }
  }
}