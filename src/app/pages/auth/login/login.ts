import { Component, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  showPassword = false;
  errorMessage = '';
  loading = false;
  loginForm;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }
  async login(): Promise<void> {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    try {
      const { email, password } = this.loginForm.getRawValue();

      const user = await this.authService.login(email, password);

      if (user.status === 'pending') {
        await this.router.navigate(['/pending']);
      } else if (user.status === 'active' && user.role === 'admin') {
        await this.router.navigate(['/admin']);
      } else if (user.status === 'active') {
        this.loginForm.reset({
          email: '',
          password: ''
        });

        this.showPassword = false;
        this.errorMessage =
          `Login successful! Your role is ${user.role}.`;
      }

    } catch (error) {
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Login failed. Please try again.';

    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }
}