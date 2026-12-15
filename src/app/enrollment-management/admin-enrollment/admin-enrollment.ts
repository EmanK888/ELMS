import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Course } from '../../models/course.model';
import { Enrollment } from '../../models/enrollment.model';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';

@Component({
  selector: 'app-admin-enrollment',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin-enrollment.html',
  styleUrl: './admin-enrollment.css',
})
export class AdminEnrollment implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly enrollmentService = inject(EnrollmentService);

  readonly students = signal<User[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly enrollments = signal<Enrollment[]>([]);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly form = this.fb.nonNullable.group({
    studentId: ['', Validators.required],
    courseId: ['', Validators.required],
  });

  // Only active students and active courses can be used for a new enrollment.
  readonly activeStudents = computed(() =>
    this.students().filter(student => student.status === 'active')
  );
  readonly activeCourses = computed(() =>
    this.courses().filter(course => course.status === 'active')
  );

  // One group per course with the students enrolled in it.
  readonly enrollmentsByCourse = computed(() => {
    const studentsById = new Map(this.students().map(s => [s.uid, s]));

    return this.courses().map(course => ({
      course,
      rows: this.enrollments()
        .filter(enrollment => enrollment.courseId === course.id)
        .map(enrollment => ({
          enrollment,
          studentName: studentsById.get(enrollment.studentId)?.fullName ?? 'Unknown student',
          studentEmail: studentsById.get(enrollment.studentId)?.email ?? '',
        })),
    }));
  });

  async ngOnInit(): Promise<void> {
    try {
      const [students, courses, enrollments] = await Promise.all([
        this.enrollmentService.getStudents(),
        this.courseService.getAllCourses(),
        this.enrollmentService.getAllEnrollments(),
      ]);

      this.students.set(students);
      this.courses.set(courses);
      this.enrollments.set(enrollments);
    } catch (error) {
      console.error('Failed to load enrollment data:', error);
      this.errorMessage.set('Failed to load data. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  async enroll(): Promise<void> {
    this.clearMessages();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { studentId, courseId } = this.form.getRawValue();

    const alreadyEnrolled = this.enrollments().some(
      enrollment => enrollment.studentId === studentId && enrollment.courseId === courseId
    );

    if (alreadyEnrolled) {
      this.errorMessage.set('This student is already enrolled in this course.');
      return;
    }

    this.saving.set(true);

    try {
      await this.enrollmentService.enroll(studentId, courseId);
      await this.reloadEnrollments();
      this.form.reset({ studentId: '', courseId: '' });
      this.successMessage.set('Student enrolled successfully.');
    } catch (error) {
      console.error('Failed to enroll student:', error);
      this.errorMessage.set('Failed to enroll the student. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  async remove(enrollment: Enrollment): Promise<void> {
    this.clearMessages();

    if (!confirm('Remove this student from the course?')) {
      return;
    }

    try {
      await this.enrollmentService.unenroll(enrollment.id);
      await this.reloadEnrollments();
      this.successMessage.set('Enrollment removed.');
    } catch (error) {
      console.error('Failed to remove enrollment:', error);
      this.errorMessage.set('Failed to remove the enrollment. Please try again.');
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }

  private async reloadEnrollments(): Promise<void> {
    this.enrollments.set(await this.enrollmentService.getAllEnrollments());
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
