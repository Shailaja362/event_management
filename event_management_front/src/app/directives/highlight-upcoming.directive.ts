import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[highlightUpcoming]',
  standalone: true
})
export class HighlightUpcomingDirective implements OnInit {
  @Input() highlightUpcoming!: string;

  constructor(private el: ElementRef) {}

  ngOnInit() {
    if (!this.highlightUpcoming) return;
    const eventDate = new Date(this.highlightUpcoming);
    const now = new Date();
    const diffDays = (eventDate.getTime() - now.getTime()) / (1000 * 3600 * 24);

    if (diffDays <= 7 && diffDays >= 0) {
      this.el.nativeElement.style.background = 'linear-gradient(135deg, #4caf50, #2e7d32)';
    } else {
       this.el.nativeElement.style.backgroundColor = 'transparent';
    }
  }
}
