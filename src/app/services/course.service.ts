import { Injectable } from '@angular/core';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

import { db } from '../firebase.config';

import { Course } from '../models/course.model';
import { Material } from '../models/material.model';
@Injectable({
  providedIn: 'root',
})
export class CourseService {
async getInstructorCourses(instructorId: string): Promise<Course[]> {

  const courseRef = collection(db, 'Courses');

  const q = query(
    courseRef,
    where('instructorId', '==', instructorId)
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Course));
}

 async getAllCourses(): Promise<Course[]> {

  const courseRef = collection(db, 'Courses');

  const querySnapshot = await getDocs(courseRef);

  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Course));
}

async addCourse(
  course: Omit<Course, 'id' | 'instructorId'>
): Promise<void> {
  const user = getAuth().currentUser;

  if (!user) {
    throw new Error('User is not authenticated');
  }

  await addDoc(collection(db, 'Courses'), {
    ...course,
    instructorId: user.uid
  });
}
async updateCourse(courseId:string , data: Partial<Omit<Course,'id'>>) {

  const courseRef = doc(db,'Courses', courseId)
   await updateDoc(courseRef,data)
}

async deleteCourse(id:string){
   const courseRef= doc(db, 'Courses', id);
   await deleteDoc(courseRef)
}

async archiveCourse(id:string){
  const courseRef= doc(db, 'Courses', id);
  await updateDoc(courseRef, {status:'archived'})
}

async reactiveCourse(id:string){
  const courseRef= doc(db, 'Courses', id);
   await updateDoc(courseRef, {status:'active'})
}

async getCourseMaterials(courseId: string): Promise<Material[]> {
  const materialRef = collection(db, 'Materials');

  const q = query(
    materialRef,
    where('courseId', '==', courseId)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Material));
}

async addMaterial(material: Omit<Material,'id'>): Promise<void> {
  const materialRef = collection(db, 'Materials');
  await addDoc(materialRef,material)  
}

async deleteMaterial(id:string){
  const materialRef= doc(db, 'Materials', id);
  await deleteDoc(materialRef)
}

async assignCourseToInstructor(courseId:string,instEmail:string): Promise<void>
{
  const email = instEmail.trim().toLowerCase();
 const q = query(collection(db, 'Users'), where('email', '==', email));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error('No user found with this email.');
  }

    const instructor = snapshot.docs[0].data();

  if (instructor['role'] !== 'instructor') {
    throw new Error('This user is not an instructor.');
  }
  if (instructor['status'] !== 'active') {
    throw new Error('This instructor account is not active.');
  }
   await updateDoc(doc(db, 'Courses', courseId), {
    instructorId: instructor['uid']
  });
}

}
