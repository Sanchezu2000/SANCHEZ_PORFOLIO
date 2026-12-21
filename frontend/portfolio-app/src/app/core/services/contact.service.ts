import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PROFILE } from '../data/portfolio.data';
import { ContactMessageRequest } from '../models/portfolio.models';

/** Without a backend, the contact form opens the visitor's email client with the message prefilled. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  send(request: ContactMessageRequest): Observable<{ message: string; id: number }> {
    const subject = encodeURIComponent(`Portfolio message from ${request.name}`);
    const body = encodeURIComponent(`${request.message}\n\n— ${request.name} (${request.email})`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    return of({ message: 'Opening your email app to send the message. Thank you!', id: 0 });
  }
}
