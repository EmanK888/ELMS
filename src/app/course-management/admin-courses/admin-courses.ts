import { Course , CourseStatus } from './../../models/course.model';
import { Component } from '@angular/core';
import {CourseService} from '../../services/course.service';
import {AuthService} from '../../services/auth.service'
import {CourseForm} from '../course-form/course-form'
import {ChangeDetectorRef} from '@angular/core'
import {CommonModule} from '@angular/common'
import {FormsModule} from '@angular/forms'
import { RouterLink } from '@angular/router';

@Component({
  imports: [CourseForm, CommonModule,FormsModule,RouterLink],
  selector: 'app-admin-courses',
  styleUrl: './admin-courses.css',
  templateUrl: './admin-courses.html',
})
export class AdminCourses {
  courses: Course[]=[];
  constructor(private courseService: CourseService , private authService: AuthService , private cdr: ChangeDetectorRef) {}
  
  async ngOnInit(): Promise<void> {
   
   const user = await this.authService.getCurrentUserProfile();
   if(!user || user.role !== 'admin'){
    return
  }
   this .courses=await this.courseService.getAllCourses();
   this.cdr.detectChanges();
}


  showCourseForm=false;

  openCourseForm(){
    this.showCourseForm=true;
  }
  
  closeCourseForm(){
    this.showCourseForm=false;
  }

  async onSaveCourse(data:{title:string;description:string; status: 'active' | 'archived'}){
   
    const user = await this.authService.getCurrentUserProfile();
    if(!user || user.role !== 'admin'){
     return
   }
    await this.courseService.addCourse({...data});
    this.courses=await this.courseService.getAllCourses();
    this.cdr.detectChanges();
    this.closeCourseForm();
  }

  selectedCourse:Course|null=null;

  selectCourse(course:Course){
   
    this.selectedCourse={...course};
     this.cdr.detectChanges();
}


async onUpdateCourse(data: { title: string; description: string; status: 'active' | 'archived' }): Promise<void> {
  if (!this.selectedCourse) return;

  try {
    await this.courseService.updateCourse(this.selectedCourse.id, data);
    this.courses = await this.courseService.getAllCourses();
    this.selectedCourse = null;
    this.cdr.detectChanges();
  } catch (error) {
    console.error('Failed to update course', error);
    alert('Failed to update course.');
  }
}

async changeCourseStatus(course: Course, event: Event) {

  const checkbox = event.target as HTMLInputElement;

  const oldStatus = course.status;

  const newStatus: CourseStatus =
    checkbox.checked ? 'active' : 'archived';

  try {

    await this.courseService.updateCourse(course.id, {
      status: newStatus
    });

    course.status = newStatus;
    this.cdr.detectChanges();

  } catch (error) {

    console.error('Error updating course status:', error);

    checkbox.checked = oldStatus === 'active';

    alert('Failed to update course status');
  }
}

async deleteCourse(course: Course): Promise<void> {
  const confirmed = confirm(`Are you sure you want to delete "${course.title}"?`);

  if (!confirmed) return;
  try {
    await this.courseService.deleteCourse(course.id);

    this.courses = await this.courseService.getAllCourses();

    if (this.selectedCourse?.id === course.id) {
      this.selectedCourse = null;
    }
    this.cdr.detectChanges();

  } catch (error) {
    console.error('Failed to delete course', error);
    alert('Failed to delete course.');
  }
}

async assignInstructor(course: Course, email: string): Promise<void> {
  try {
    await this.courseService.assignCourseToInstructor(course.id, email);
    this.courses = await this.courseService.getAllCourses();
    this.cdr.detectChanges();
    alert('Course assigned successfully.');
  } catch (error: any) {
    alert(error.message || 'Failed to assign course.');
  }
}

}
