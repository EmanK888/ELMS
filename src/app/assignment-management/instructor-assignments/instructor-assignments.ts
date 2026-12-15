import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Assignment } from '../../models/assignment.model';
import { Course } from '../../models/course.model';
import { AssignmentService } from '../../services/assignment.service';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-instructor-assignments',
  imports: [ReactiveFormsModule, DatePipe, RouterLink],
  templateUrl: './instructor-assignments.html',
  styleUrl: './instructor-assignments.css',
})
export class InstructorAssignments implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly assignmentService = inject(AssignmentService);

  readonly courses = signal<Course[]>([]);
  readonly selectedCourseId = signal('');
  readonly assignments = signal<Assignment[]>([]);
  readonly editingId = signal<string | null>(null);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  // yyyy-MM-dd of today, used to flag overdue assignments.
  readonly today = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', Validators.required],
    deadline: ['', Validators.required],
  });

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.authService.getCurrentUserProfile();

      if (!user) {
        this.errorMessage.set('You must be logged in to manage assignments.');
        return;
      }

      // The instructor can only manage assignments of his own courses.
      this.courses.set(await this.courseService.getInstructorCourses(user.uid));
    } catch (error) {
      console.error('Failed to load instructor courses:', error);
      this.errorMessage.set('Failed to load your courses. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  async selectCourse(courseId: string): Promise<void> {
    this.clearMessages();
    this.cancelEdit();
    this.selectedCourseId.set(courseId);
    await this.loadAssignments();
  }

  async save(): Promise<void> {
    this.clearMessages();

    if (!this.selectedCourseId()) {
      this.errorMessage.set('Please select a course first.');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, description, deadline } = this.form.getRawValue();
    const editingId = this.editingId();

    this.saving.set(true);

    try {
      if (editingId) {
        await this.assignmentService.updateAssignment(editingId, { title, description, deadline });
        this.successMessage.set('Assignment updated.');
      } else {
        await this.assignmentService.addAssignment({
          courseId: this.selectedCourseId(),
          title,
          description,
          deadline,
        });
        this.successMessage.set('Assignment created.');
      }

      this.cancelEdit();
      await this.loadAssignments();
    } catch (error) {
      console.error('Failed to save assignment:', error);
      this.errorMessage.set('Failed to save the assignment. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  startEdit(assignment: Assignment): void {
    this.clearMessages();
    this.editingId.set(assignment.id);
    this.form.setValue({
      title: assignment.title,
      description: assignment.description,
      deadline: assignment.deadline,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ title: '', description: '', deadline: '' });
  }

  async remove(assignment: Assignment): Promise<void> {
    this.clearMessages();

    if (!confirm(`Delete the assignment "${assignment.title}"?`)) {
      return;
    }

    try {
      await this.assignmentService.deleteAssignment(assignment.id);

      if (this.editingId() === assignment.id) {
        this.cancelEdit();
      }

      await this.loadAssignments();
      this.successMessage.set('Assignment deleted.');
    } catch (error) {
      console.error('Failed to delete assignment:', error);
      this.errorMessage.set('Failed to delete the assignment. Please try again.');
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }

  private async loadAssignments(): Promise<void> {
    const courseId = this.selectedCourseId();

    if (!courseId) {
      this.assignments.set([]);
      return;
    }

    try {
      this.assignments.set(await this.assignmentService.getAssignmentsByCourse(courseId));
    } catch (error) {
      console.error('Failed to load assignments:', error);
      this.errorMessage.set('Failed to load assignments. Please try again.');
    }
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
