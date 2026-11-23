
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { RegistrationRole } from '../../../models/user.model';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  fullName = '';
  email = '';
  password = '';
  role: RegistrationRole = 'student';
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async register() {
    this.errorMessage = '';
    this.loading = true;

    try {
      await this.authService.register(
        this.fullName,
        this.email,
        this.password,
        this.role
      );

      await this.router.navigate(['/pending']);

    } catch (error) {
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Registration failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}
