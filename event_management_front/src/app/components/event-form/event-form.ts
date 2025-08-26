import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventItem } from 'src/app/models';
import { EventService } from 'src/app/services/event.service';
import { Breadcrumb } from '../layout/breadcrumbs/breadcrumbs';

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.html',
  imports: [CommonModule, ReactiveFormsModule, Breadcrumb],

})
export class EventFormComponent implements OnInit {
  form!: FormGroup;
  id: string | null = null;
  isSubmitting = false;
  breadcrumbData: any = null;
  mode: string = '';
  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {

    this.id = this.route.snapshot.paramMap.get('id');
    const isEdit = this.route.snapshot.url.some(segment => segment.path === 'edit');

    if (!this.id) {
      this.mode = 'add';
    } else if (isEdit) {
      this.mode = 'edit';
    } else {
      this.mode = 'view';
    }

    this.setBreadcrumb(this.id);
    this.form = this.fb.group({
      title: ['', Validators.required],
      date: ['', Validators.required],
      description: ['', Validators.required],
    });

    if (this.id) {
      this.eventService.getById(this.id).subscribe((event: EventItem) => {
        this.form.patchValue({
          title: event.title,
          date: this.formatDateForInput(event.date), // <-- fixed
          description: event.description,
        });
      });
    }
  }
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formData = this.form.value;

    const request = this.id
      ? this.eventService.updateEvent(this.id, formData)
      : this.eventService.createEvent(formData);

    request.subscribe({
      next: () => {
        alert(this.id ? 'Event updated successfully!' : 'Event created successfully!');
        this.router.navigate(['/events']);
      },
      error: () => {
        alert('Something went wrong. Please try again.');
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }

  private formatDateForInput(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  setBreadcrumb(id: string | null) {
    if (this.mode === 'add') {
      this.breadcrumbData = {
        page_title: 'Add Event',
        back: '/events',
        links: [
          { page: 'Events', link: '', active_link: false },
          { page: 'Add Event', link: '/events/add', active_link: true }
        ]
      };
    } else if (this.mode === 'edit') {
      this.breadcrumbData = {
        page_title: 'Edit Event',
        back: '/events',
        links: [
          { page: 'Events', link: '', active_link: false },
          { page: 'Edit Event', link: `/events/edit/${id}`, active_link: true }
        ]
      };
    }
  }
}
