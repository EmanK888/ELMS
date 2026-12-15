import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { startWith } from 'rxjs';

import { Course } from '../../models/course.model';
import { AuthService } from '../../services/auth.service';
import { EnrollmentService } from '../../services/enrollment.service';

@Component({
  selector: 'app-student-courses',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-courses.html',
  styleUrl: './student-courses.css',
})
export class StudentCourses implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly enrollmentService = inject(EnrollmentService);

  readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly searchTerm = toSignal(
    this.searchControl.valueChanges.pipe(startWith('')),
    { initialValue: '' }
  );

  readonly courses = signal<Course[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  readonly filteredCourses = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    if (!term) {
      return this.courses();
    }

    return this.courses().filter(
      course =>
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term)
    );
  });

  async ngOnInit(): Promise<void> {
    try {
      const user = await this.authService.getCurrentUserProfile();

      if (!user) {
        this.errorMessage.set('You must be logged in to view your courses.');
        return;
      }

      this.courses.set(await this.enrollmentService.getStudentCourses(user.uid));
    } catch (error) {
      console.error('Failed to load student courses:', error);
      this.errorMessage.set('Failed to load your courses. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
