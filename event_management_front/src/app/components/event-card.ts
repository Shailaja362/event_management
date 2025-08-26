import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { EventItem, EventRegisteredItem } from '../models';
import { HighlightUpcomingDirective } from '../directives/highlight-upcoming.directive';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [CommonModule, DatePipe,HighlightUpcomingDirective],
  templateUrl: './event-card.html',
  styleUrl:'./event-card.css'
})
export class EventCardComponent {
  @Input() event!: EventRegisteredItem;
}
