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
//   async login(): Promise<void> {
//   this.errorMessage = '';

//   if (this.loginForm.invalid) {
//     this.loginForm.markAllAsTouched();
//     return;
//   }

//   this.loading = true;

//   try {
//     const { email, password } = this.loginForm.getRawValue();

//     const user = await this.authService.login(email, password);

//     if (user.status === 'pending') {
//       await this.router.navigate(['/pending']);

//     } else if (user.status === 'active' && user.role === 'admin') {
//       await this.router.navigate(['/admin']);

//     } else if (user.status === 'active' && user.role === 'instructor') {
//       await this.router.navigate(['/instructor/my-courses']);

//     } else {
//       this.errorMessage = 'Your account status or role is not recognized.';
//     }

//   } catch (error) {
//     this.errorMessage =
//       error instanceof Error
//         ? error.message
//         : 'Login failed. Please try again.';

//   } finally {
//     this.loading = false;
//     this.cdr.detectChanges();
//   }
// }


async login(): Promise<void> {
  this.errorMessage = '';

  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    console.log('Login form is invalid');
    return;
  }

  this.loading = true;

  try {
    const { email, password } = this.loginForm.getRawValue();

    console.log('Attempting login...');

    const user = await this.authService.login(email, password);

    console.log('Login successful!');
    console.log('User role:', user.role);
    console.log('User status:', user.status);

    if (user.status === 'pending') {
      console.log('Navigating to pending...');
      await this.router.navigate(['/pending']);

    } else if (user.status === 'active' && user.role === 'admin') {
      console.log('Navigating to admin...');
      await this.router.navigate(['/admin']);

    } else if (user.status === 'active' && user.role === 'instructor') {
      console.log('Navigating to instructor courses...');
      await this.router.navigate(['/instructor/my-courses']);

    // P3: active students go to their courses page
    } else if (user.status === 'active' && user.role === 'student') {
      console.log('Navigating to student courses...');
      await this.router.navigate(['/student/courses']);

    } else {
      this.errorMessage = 'Your account status or role is not recognized.';
      console.log('Unrecognized role or status:', user);
    }

  } catch (error) {
    console.error('Login error:', error);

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