import { Component , Input , Output,EventEmitter} from '@angular/core';
import {Course} from '../../models/course.model'
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-course-form',
  styleUrl: './course-form.css',
  templateUrl: './course-form.html',
})
export class CourseForm {

  @Input() course: Course | null = null;


@Output() saveCourse = new EventEmitter<{
  title: string;
  description: string;
  status: 'active' | 'archived';
}>();

  @Output() cancel = new EventEmitter<void>();

    title = '';
    description = '';
    status: 'active' | 'archived' = 'active';
   ngOnChanges() {
  if (this.course) {
    this.title = this.course.title;
    this.description = this.course.description;
    this.status = this.course.status;
  } else {
    this.title = '';
    this.description = '';
    this.status = 'active';
  }
}
onSubmit() {
  if (!this.title.trim() || !this.description.trim()) {
    return;
  }

  this.saveCourse.emit({
    title: this.title.trim(),
    description: this.description.trim(),
    status: this.status
  });

  this.title = '';
  this.description = '';
}



}
