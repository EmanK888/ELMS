
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-pending',
  templateUrl: './pending.html',
  styleUrl: './pending.css'
})
export class Pending {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async logout() {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
