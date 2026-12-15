import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Course } from '../../models/course.model';
import { Material } from '../../models/material.model';
import { AuthService } from '../../services/auth.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly enrollmentService = inject(EnrollmentService);

  readonly course = signal<Course | null>(null);
  readonly materials = signal<Material[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  async ngOnInit(): Promise<void> {
    try {
      const courseId = this.route.snapshot.paramMap.get('courseId');
      const user = await this.authService.getCurrentUserProfile();

      if (!courseId || !user) {
        this.errorMessage.set('Course not found.');
        return;
      }

      // Looking the course up among the student's own courses
      // also guarantees the student is enrolled in it.
      const studentCourses = await this.enrollmentService.getStudentCourses(user.uid);
      const course = studentCourses.find(c => c.id === courseId) ?? null;

      if (!course) {
        this.errorMessage.set('Course not found or you are not enrolled in it.');
        return;
      }

      this.course.set(course);
      this.materials.set(await this.courseService.getCourseMaterials(course.id));
    } catch (error) {
      console.error('Failed to load course details:', error);
      this.errorMessage.set('Failed to load the course. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
