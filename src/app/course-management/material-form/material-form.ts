import { Material } from './../../models/material.model';
import { Component , Input , Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-material-form',
  styleUrl: './material-form.css',
  templateUrl: './material-form.html',
})
export class MaterialForm {

  @Input() courseId:string='';

  @Output() saveChanges = new EventEmitter<{
    title: string;
    url:string;
    courseId:string;
  }> ();
  
  @Output() cancel = new EventEmitter<void>();

   title = '';
   url='';

  onSubmit(){
    if(!this.title.trim()||!this.url.trim()||!this.courseId.trim()){
      return;
    }
    this.saveChanges.emit({
      title: this.title,
      url: this.url,
      courseId: this.courseId
    });
    this.title=''
    this.url=''
  }

 
}
