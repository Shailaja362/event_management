import { Component,effect  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.html',
  imports: [
    CommonModule,
    RouterModule
  ]
})
export class SidebarComponent {

    role: 'admin' | 'user' | null = null;

  constructor(
    private router: Router,
    private authService:AuthService
  ) {

  }


   ngOnInit() {
    this.role = this.authService.getUserRole();
  }

  logout() {
     this.authService.logout();
     this.router.navigate(['/login']);
  }

}
