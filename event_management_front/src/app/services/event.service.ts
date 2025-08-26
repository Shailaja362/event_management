import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable , map } from 'rxjs';
import { EventItem } from '../models';

@Injectable({ providedIn: 'root' })

export class EventService {

  private apiUrl = 'http://localhost:3000/api/events';

  constructor(private http: HttpClient) {}

   getAll(): Observable<EventItem[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(events =>
        events.map(ev => ({
          id: ev.id,
          title: ev.title,
          description: ev.description,
          date: ev.date,
          createdBy: ev.createdBy,
          registered: ev.registered
        }))
      )
    );
  }

  getById(id: string): Observable<EventItem> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(ev => ({
        id: ev.id,
        title: ev.title,
        description: ev.description,
        date: ev.date,
        createdBy: ev.createdBy,
        registered: ev.registered
      }))
    );
  }

  register(eventId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/registration/${eventId}`, {eventId });
  }

  getUpcomingEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${this.apiUrl}/upcoming`);
  }

  deleteEvent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

   createEvent(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateEvent(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

}
