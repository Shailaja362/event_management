
import { Component, OnInit, signal, computed } from '@angular/core';
import { EventItem, EventRegisteredItem, UserItem } from '../../models';
import { AuthService } from 'src/app/services/auth.service';
import { EventService } from 'src/app/services/event.service';
import { CommonModule} from '@angular/common';
import { EventCardComponent } from '../event-card';
import { Breadcrumb } from '../layout/breadcrumbs/breadcrumbs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, EventCardComponent , Breadcrumb],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  role: 'admin' | 'user' | null = null;
  events = signal<EventRegisteredItem[]>([]);
  users = signal<UserItem[]>([]);
  currentPage = signal(1);
  pageSize = 5;
  pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );
  breadcrumbData = {
    page_title: 'Dashboard',
    links: [
      { page: 'Dashboard', link: '/dashboard', active_link: true },
    ]
  };
  constructor(private eventService: EventService, private authService: AuthService) { }

  ngOnInit(): void {
    this.loadEvents();
    this.loadUsers();
    this.eventService.getUpcomingEvents().subscribe((res) => {
      this.events.set(res);
    });
    this.role = this.authService.getUserRole();
  }



  goToPage(page: number) {
    this.currentPage.set(page);
  }

  loadEvents() {
    this.eventService.getAll().subscribe({
      next: (data: EventItem[]) => {
        if (data && data.length > 0) {
          this.events.set(data);
        } else {
          console.warn('No events returned from API');
        }
      },
      error: (err) => {
        console.error('Failed to load events', err);
      }
    });
  }


  loadUsers() {
    this.authService.getAllUsers().subscribe({
      next: (data: UserItem[]) => {
        this.users.set(data);
      },
      error: (err) => {
        console.error('Failed to load events', err);
      }
    });
  }

  onRegister(event: EventItem) {
    console.log('User registered for event', event);
  }

  totalPages = computed(() =>
    Math.ceil(this.users().length / this.pageSize)
  );

  paginatedUsers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.users().slice(start, start + this.pageSize);
  });

   nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }
}

