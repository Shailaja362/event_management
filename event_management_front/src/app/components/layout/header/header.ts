import { NgIf } from '@angular/common';
import { Component, signal} from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
  standalone: true,
  imports: [NgIf]
})
export class HeaderComponent {
   userMenuOpen = false;

   userName = signal('');
  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
      this.userName.set(this.authService.getCurrentUser().name);
  }

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

    logout() {
     this.authService.logout();
     this.router.navigate(['/login']);
  }
}
