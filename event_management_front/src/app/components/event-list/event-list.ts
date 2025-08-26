import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { EventItem, EventRegisteredItem } from 'src/app/models';
import { AuthService } from 'src/app/services/auth.service';
import { EventService } from 'src/app/services/event.service';
import { Breadcrumb } from '../layout/breadcrumbs/breadcrumbs';

@Component({
  selector: 'app-events',
  templateUrl: './event-list.html',
  styleUrls: ['./event-list.css'],
  imports: [RouterModule, CommonModule, Breadcrumb]
})
export class EventsListComponent implements OnInit {
  event: WritableSignal<EventItem[]> = signal([]);
  registerdEvent: WritableSignal<EventRegisteredItem[]> = signal([]);
  currentPage = 1;
  pageSize = 5;
  role: 'admin' | 'user' | null = null;

  breadcrumbData = {
    page_title: 'Event List',
    links: [
      { page: 'Event List', link: '/events', active_link: true },
    ]
  };

  constructor(private eventService: EventService,private authService:AuthService,private router: Router,) {}

  ngOnInit(): void {
    this.loadEvents();
    this.role = this.authService.getUserRole();

  }

  loadEvents() {
    this.eventService.getAll().subscribe({
      next: (data: EventItem[]) => {
        if (data && data.length > 0) {
          this.event.set(data);
        } else {
          console.warn('No events returned from API');
        }
      },
      error: (err) => {
        console.error('Failed to load events', err);
      }
    });
  }

  paginatedEvents(): EventItem[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.event().slice(start, start + this.pageSize); // access value with ()
  }

  totalPages(): number {
    return Math.ceil(this.event().length / this.pageSize); // access value with ()
  }

  pages(): number[] {
    return Array(this.totalPages()).fill(0).map((_, i) => i + 1);
  }

  previousPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) this.currentPage++;
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  deleteEvent(id: string): void {
    if (confirm('Are you sure you want to delete this event?')) {
      this.eventService.deleteEvent(id).subscribe(() => {
        this.event.set(this.event().filter(ev => ev.id !== id));
      });
    }
  }

  updateEvent(id: number): void {
       this.router.navigate(['/events/edit', id]);
  }

  registerEvent(eventId: string) {
    this.eventService.register(eventId).subscribe({
      next: () => {
        this.event.update((current) =>
          current.map((e) =>
            e.id === eventId ? { ...e, registered: true } : e
          )
        );
      },
      error: (err) => {
        alert(err.error.message || 'Registration failed');
      },
    });
  }
}
