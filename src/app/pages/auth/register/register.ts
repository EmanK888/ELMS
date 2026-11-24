import { Component, ChangeDetectorRef } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { RegistrationRole } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  errorMessage = '';
  loading = false;
  showPassword = false;
  registerForm;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.registerForm = this.fb.nonNullable.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['student' as RegistrationRole, Validators.required]
    });
  }
  async register(): Promise<void> {
    this.errorMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    try {
      const { fullName, email, password, role } =
        this.registerForm.getRawValue();

      await this.authService.register(
        fullName,
        email,
        password,
        role
      );
      this.registerForm.reset({
        fullName: '',
        email: '',
        password: '',
        role: 'student'
      });

      this.showPassword = false;
      await this.router.navigate(['/pending']);

    } catch (error) {
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Registration failed. Please try again.';

    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}