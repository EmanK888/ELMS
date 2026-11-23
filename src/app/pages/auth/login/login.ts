
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async login() {
    this.errorMessage = '';
    this.loading = true;

    try {
      const user = await this.authService.login(
        this.email,
        this.password
      );

      if (user.status === 'pending') {
        await this.router.navigate(['/pending']);
      } else if (user.status === 'active') {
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
    }
  }
}
