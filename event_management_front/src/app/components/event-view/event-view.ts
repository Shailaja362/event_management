import { Component, OnInit, signal } from '@angular/core';
import { EventService } from 'src/app/services/event.service';
import { EventItem } from 'src/app/models';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Breadcrumb } from '../layout/breadcrumbs/breadcrumbs';

@Component({
  selector: 'app-event-view',
  templateUrl: './event-view.html',
  imports:[CommonModule,Breadcrumb]
})
export class EventViewComponent implements OnInit {
  events = signal<EventItem[]>([]);
  loading = signal(true);
  id: string | null = null;

  breadcrumbData = {
    page_title: 'View Event',
    back: '/events',
    links: [
      { page: 'Events', link: '', active_link: false },
      { page: 'View Event', link: '/events/:id', active_link: true }
    ]
  };

  constructor(private eventService: EventService,private router: Router,private route:ActivatedRoute) {}

  ngOnInit(): void {
    this.fetchEvents();
  }

  fetchEvents() {
  this.id = this.route.snapshot.paramMap.get('id');
  this.loading.set(true);

  if (this.id) {
    this.eventService.getById(this.id).subscribe({
      next: (event: EventItem) => {
        this.events.set([event]);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching event', err);
        this.loading.set(false);
      }
    });
  }
}

}
