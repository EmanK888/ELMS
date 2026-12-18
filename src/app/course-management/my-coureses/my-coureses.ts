import { Component, OnInit, ChangeDetectorRef  } from '@angular/core';
import { CourseService } from '../../services/course.service';
import { AuthService } from '../../services/auth.service';
import { Course } from '../../models/course.model';
import {Material} from '../../models/material.model'
import { CommonModule } from '@angular/common';
import { MaterialForm } from '../material-form/material-form';
import { FormsModule } from '@angular/forms';
import {CourseForm} from '../course-form/course-form'

@Component({
  imports: [CommonModule, MaterialForm, FormsModule, CourseForm],
  selector: 'app-my-coureses',
  styleUrl: './my-coureses.css',
  templateUrl: './my-coureses.html',
})
export class MyCoureses implements OnInit {
  courses: Course[] = [];
  selectedCourse: Course | null = null;

  materials: Material[] = [];

  activeTab: 'details' | 'materials' = 'materials';

  constructor(private courseService: CourseService, private authService: AuthService, private cdr: ChangeDetectorRef) {}

//   async ngOnInit(): Promise<void> {

//     const user= await this.authService.getCurrentUserProfile()
//     if(!user || user.role !== 'instructor'){
//         return;
//   }
//      this.courses= await this.courseService.getInstructorCourses(user.uid)
// }

// async ngOnInit(): Promise<void> {
//   try {
//     const user = await this.authService.getCurrentUserProfile();

//     console.log('Current user:', user);
//     console.log('Instructor UID:', user?.uid);

//     if (!user || user.role !== 'instructor') {
//       return;
//     }

//     this.courses = await this.courseService.getInstructorCourses(user.uid);

//     console.log('Loaded courses:', this.courses);

//   } catch (error) {
//     console.error('Error loading instructor courses:', error);
//   }
// }

async ngOnInit(): Promise<void> {
  try {
    const user = await this.authService.getCurrentUserProfile();

    console.log('Current user:', user);

    if (!user || user.role !== 'instructor') {
      return;
    }

    this.courses = await this.courseService.getInstructorCourses(user.uid);

    console.log('Loaded courses:', this.courses);
    console.log('Courses count:', this.courses.length);

    this.cdr.detectChanges();

  } catch (error) {
    console.error('Error loading courses:', error);
  }
}

// async selectCourse(course: Course): Promise<void> {
//   this.selectedCourse = course;
//   this.activeTab = 'materials';

//   try {
//     this.materials = await this.courseService.getCourseMaterials(course.id);
//     console.log('Loaded materials:', this.materials);

//     this.cdr.detectChanges();

//   } catch (error) {
//     console.error('Error loading materials:', error);
//   }
// }

async selectCourse(course: Course): Promise<void> {
  this.selectedCourse = course;
  this.activeTab = 'materials';

  try {
    this.materials = await this.courseService.getCourseMaterials(course.id);
    this.cdr.detectChanges();
  } catch (error) {
    console.error('Error loading materials:', error);
  }
}

showMaterialForm = false;
openMaterialForm(): void {
  this.showMaterialForm = true;
}

closeMaterialForm(): void {
  this.showMaterialForm = false;
}

showCourseForm = false;


openCourseForm(): void {

  this.showCourseForm = true;
}

closeCourseForm(): void {
  this.showCourseForm = false;
}

// async onSaveCourse(data: { title: string; description: string; status: 'active' | 'archived' }): Promise<void> {
//   const user = await this.authService.getCurrentUserProfile();
//   if (!user) return;

//   try {
//     await this.courseService.addCourse({
//       ...data,
//       instructorId: user.uid
//     });

//     this.courses = await this.courseService.getInstructorCourses(user.uid);
//     this.closeCourseForm();
//   } catch (err) {
//     console.error('Failed to create course', err);
//   }
// }

async onSaveCourse(data: { title: string; description: string; status: 'active' | 'archived' }): Promise<void> {
  console.log('2. parent received', data);
  const user = await this.authService.getCurrentUserProfile();
  console.log('3. user', user);
  if (!user) { console.log('3b. no user, returning'); return; }

  try {
    await this.courseService.addCourse({ ...data});
    console.log('4. saved to Firestore');
    this.courses = await this.courseService.getInstructorCourses(user.uid);
    console.log('5. reloaded', this.courses.length);
    this.closeCourseForm();
  } catch (err) {
    console.error('FAILED', err);
  }
}

async onSaveMaterial(data: {
  title: string;
  url: string;
  courseId: string;
}): Promise<void> {

  try {
    await this.courseService.addMaterial(data);

    // Reload materials for the selected course
    this.materials = await this.courseService.getCourseMaterials(data.courseId);

    // Close the modal after successful saving
    this.closeMaterialForm();

    this.cdr.detectChanges();

  } catch (error) {
    console.error('Failed to add material:', error);
  }
}

async deleteMaterial(id:string) :Promise<void>{
if (!confirm('Delete this material?')) return;
try{
    await this.courseService.deleteMaterial(id);
    this.materials = this.materials.filter(m => m.id !== id);
    this.cdr.detectChanges();
  } catch (error) {
    console.error('Failed to delete material', error);
    alert('Failed to delete material.');
  }
}
}


