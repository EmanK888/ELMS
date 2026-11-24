import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { auth } from '../../../firebase.config';
import { User, UserStatus, RegistrationRole } from '../../../models/user.model';

import { UserManagementService } from '../../../services/user-management.spec';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-users',
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  users: User[] = [];
  searchTerm = '';

  loading = true;
  errorMessage = '';

  coursesCount: number | null = null;

  constructor(
    private userService: UserManagementService,
    private adminService: AdminService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadUsers();
  }

  async loadUsers(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      const allUsers = await this.userService.getAllUsers();

      const currentAdminUid = auth.currentUser?.uid;

      // Do not show the currently logged-in admin in the users table.
      this.users = allUsers.filter(
        user => user.uid !== currentAdminUid
      );

      // Courses are read-only in this task.
      try {
        this.coursesCount = await this.adminService.getCoursesCount();
      } catch (error) {
        console.warn('Courses count is not available yet:', error);
        this.coursesCount = null;
      }

    } catch (error) {
      console.error('Failed to load users:', error);
      this.errorMessage = 'Failed to load users. Please try again.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  get filteredUsers(): User[] {
    const search = this.searchTerm.toLowerCase().trim();

    return this.users.filter(user =>
      user.fullName.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search)
    );
  }

  get studentsCount(): number {
    return this.users.filter(user => user.role === 'student').length;
  }

  get instructorsCount(): number {
    return this.users.filter(user => user.role === 'instructor').length;
  }

  async changeStatus(uid: string, status: UserStatus): Promise<void> {
    try {
      await this.userService.updateUserStatus(uid, status);
      await this.loadUsers();
    } catch (error) {
      console.error('Failed to update status:', error);
      this.errorMessage = 'Failed to update user status.';
      this.cdr.detectChanges();
    }
  }

  async changeRole(uid: string, role: RegistrationRole): Promise<void> {
    try {
      await this.userService.updateUserRole(uid, role);
      await this.loadUsers();
    } catch (error) {
      console.error('Failed to update role:', error);
      this.errorMessage = 'Failed to update user role.';
      this.cdr.detectChanges();
    }
  }

  async deleteUser(uid: string): Promise<void> {
    const confirmed = confirm(
      'Are you sure you want to delete this user?'
    );

    if (!confirmed) {
      return;
    }

    try {
      // Deletes the Firestore Users document only.
      await this.userService.deleteUser(uid);
      await this.loadUsers();
    } catch (error) {
      console.error('Failed to delete user:', error);
      this.errorMessage = 'Failed to delete user.';
      this.cdr.detectChanges();
    }
  }

  goToDashboard(): void {
    this.router.navigate(['/admin']);
  }
}