import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

interface Appointment {
  id: string;
  startTime: string;
  location: string;
}

interface Location {
  id: string;
  name: string;
}

interface SchedulerConfig {
  locations: Location[];
  duration: number;
  startHour: number;
  endHour: number;
}

interface SchedulerTranslations {
  title: string;
  noAppointments: string;
  addAppointment: string;
  newAppointment: string;
  location: string;
  date: string;
  startTime: string;
  save: string;
  cancel: string;
  cancelConfirm: string;
  createSuccess: string;
  createFail: string;
  cancelSuccess: string;
  cancelFail: string;
  noSlotsAvailable: string;
  noConfig: string;
  serviceError: string;
}

@Component({
  selector: 'app-appointment-scheduler',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './appointment-scheduler.component.html',
  styleUrl: './appointment-scheduler.component.scss'
})
export class AppointmentSchedulerComponent implements OnInit, OnDestroy {
  @Input() hostComponent?: any;
  @Input() apiEndpoint: string = 'https://api-eu.exldevnetwork.net/alma-scheduler/patron';
  @Input() sandbox: boolean = false;
  @Input() apiKey?: string;
  
  appointments: Appointment[] = [];
  config: SchedulerConfig | null = null;
  showForm: boolean = false;
  loading: boolean = false;
  message: { text: string; type: 'success' | 'error' | 'warning' } | null = null;
  
  newEvent = {
    location: '',
    date: '',
    startTime: ''
  };
  
  availableSlots: string[] = [];
  currentLang: string = 'en';
  translations: SchedulerTranslations;
  
  private langChangeSubscription?: Subscription;
  private readonly defaultTranslations: Record<string, SchedulerTranslations> = {
    en: {
      title: 'Appointments',
      noAppointments: 'You have no appointments scheduled.',
      addAppointment: 'Add appointment',
      newAppointment: 'New Appointment',
      location: 'Location',
      date: 'Date',
      startTime: 'Start time',
      save: 'Save',
      cancel: 'Cancel',
      cancelConfirm: 'Are you sure you want to cancel this appointment?',
      createSuccess: 'Appointment successfully scheduled',
      createFail: 'Could not create appointment: ',
      cancelSuccess: 'Appointment cancelled',
      cancelFail: 'Could not cancel appointment: ',
      noSlotsAvailable: 'No available time slots for the selected date and location.',
      noConfig: 'Configuration is not available.',
      serviceError: 'Cannot communicate with scheduler service'
    },
    de: {
      title: 'Termine',
      noAppointments: 'Sie haben keine Termine geplant.',
      addAppointment: 'Termin hinzufügen',
      newAppointment: 'Neuer Termin',
      location: 'Standort',
      date: 'Datum',
      startTime: 'Startzeit',
      save: 'Speichern',
      cancel: 'Abbrechen',
      cancelConfirm: 'Möchten Sie diesen Termin wirklich absagen?',
      createSuccess: 'Termin erfolgreich geplant',
      createFail: 'Termin konnte nicht erstellt werden: ',
      cancelSuccess: 'Termin abgesagt',
      cancelFail: 'Termin konnte nicht abgesagt werden: ',
      noSlotsAvailable: 'Für das gewählte Datum und den gewählten Standort sind keine Zeitfenster verfügbar.',
      noConfig: 'Konfiguration ist nicht verfügbar.',
      serviceError: 'Kommunikation mit dem Terminplanungsdienst nicht möglich'
    },
    fr: {
      title: 'Rendez-vous',
      noAppointments: 'Vous n\'avez aucun rendez-vous pr\u00e9vu.',
      addAppointment: 'Ajouter un rendez-vous',
      newAppointment: 'Nouveau rendez-vous',
      location: 'Lieu',
      date: 'Date',
      startTime: 'Heure de d\u00e9but',
      save: 'Enregistrer',
      cancel: 'Annuler',
      cancelConfirm: '\u00cates-vous s\u00fbr de vouloir annuler ce rendez-vous?',
      createSuccess: 'Rendez-vous planifi\u00e9 avec succ\u00e8s',
      createFail: 'Impossible de cr\u00e9er le rendez-vous: ',
      cancelSuccess: 'Rendez-vous annul\u00e9',
      cancelFail: 'Impossible d\'annuler le rendez-vous: ',
      noSlotsAvailable: 'Aucun créneau horaire disponible pour la date et le lieu sélectionnés.',
      noConfig: 'La configuration n\'est pas disponible.',
      serviceError: 'Impossible de communiquer avec le service de rendez-vous'
    },
    it: {
      title: 'Appuntamenti',
      noAppointments: 'Non hai appuntamenti programmati.',
      addAppointment: 'Aggiungi appuntamento',
      newAppointment: 'Nuovo appuntamento',
      location: 'Sede',
      date: 'Data',
      startTime: 'Ora di inizio',
      save: 'Salva',
      cancel: 'Annulla',
      cancelConfirm: 'Sei sicuro di voler annullare questo appuntamento?',
      createSuccess: 'Appuntamento programmato con successo',
      createFail: 'Impossibile creare l\'appuntamento: ',
      cancelSuccess: 'Appuntamento annullato',
      cancelFail: 'Impossibile annullare l\'appuntamento: ',
      noSlotsAvailable: 'Nessuna fascia oraria disponibile per la data e il luogo selezionati.',
      noConfig: 'La configurazione non \u00e8 disponibile.',
      serviceError: 'Impossibile comunicare con il servizio appuntamenti'
    }
  };

  constructor(
    private http: HttpClient,
    private translate: TranslateService
  ) {
    this.translations = this.defaultTranslations['en'];
  }

  ngOnInit(): void {
    this.updateTranslations();
    this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
      this.updateTranslations();
    });
    this.awaitAuthToken().then(tokenFound => {
      if (tokenFound) {
        this.loadConfig();
      } else {
        console.warn('AppointmentScheduler: JWT token not found after timeout');
        this.message = { text: this.translations.serviceError + ' (auth token missing)', type: 'error' };
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  private updateTranslations(): void {
    this.currentLang = this.translate.currentLang || this.translate.defaultLang || 'en';
    this.translations = this.defaultTranslations[this.currentLang] || this.defaultTranslations['en'];
  }

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('primoExploreJwt')?.replace(/"/g, '');
    const headers: Record<string,string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    // Intentionally NOT sending X-Api-Key header due to CORS rejection.
    return new HttpHeaders(headers);
  }

  private awaitAuthToken(maxWaitMs: number = 4000, intervalMs: number = 200): Promise<boolean> {
    const start = Date.now();
    return new Promise(resolve => {
      const check = () => {
        const token = sessionStorage.getItem('primoExploreJwt');
        if (token) {
          console.log('AppointmentScheduler: JWT token detected (length:', token.length, ')');
          resolve(true);
          return;
        }
        if (Date.now() - start >= maxWaitMs) {
          resolve(false);
          return;
        }
        setTimeout(check, intervalMs);
      };
      check();
    });
  }

  private logJwtClaims(): void {
    const rawToken = sessionStorage.getItem('primoExploreJwt');
    if (!rawToken) {
      console.warn('AppointmentScheduler: No JWT present for decoding');
      return;
    }
    const parts = rawToken.split('.');
    if (parts.length < 2) {
      console.warn('AppointmentScheduler: JWT format unexpected');
      return;
    }
    try {
      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));
      console.log('AppointmentScheduler: JWT header:', header);
      console.log('AppointmentScheduler: JWT payload (subset):', {
        iss: payload.iss,
        aud: payload.aud,
        sub: payload.sub,
        exp: payload.exp,
        iat: payload.iat
      });
    } catch (e) {
      console.warn('AppointmentScheduler: Failed to decode JWT', e);
    }
  }

  loadConfig(): void {
    this.loading = true;
    let baseUrl = `${this.apiEndpoint}/config`;
    const params: string[] = [];
    if (this.sandbox) params.push('sandbox=true');
    if (this.apiKey) params.push(`apiKey=${encodeURIComponent(this.apiKey)}`);
    const url = params.length ? `${baseUrl}?${params.join('&')}` : baseUrl;
    
    console.log('Loading config from:', url);
    console.log('Headers:', this.getHeaders());
    const rawToken = sessionStorage.getItem('primoExploreJwt');
    console.log('JWT Token present:', !!rawToken, 'length:', rawToken ? rawToken.length : 0);
    this.logJwtClaims();
    // No fallback with alternative headers now; CORS disallowed custom header previously.
    
    this.http.get<SchedulerConfig>(url, { headers: this.getHeaders() })
      .subscribe({
        next: (config) => {
          console.log('Config loaded successfully:', config);
          this.config = config;
          this.loadAppointments();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading config:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Error details:', error.error);
          this.message = { text: `${this.translations.noConfig} (${error.status}: ${error.statusText || error.message})`, type: 'warning' };
          this.loading = false;
        }
      });
  }

  loadAppointments(): void {
    let baseUrl = `${this.apiEndpoint}/events`;
    const params: string[] = [];
    if (this.sandbox) params.push('sandbox=true');
    if (this.apiKey) params.push(`apiKey=${encodeURIComponent(this.apiKey)}`);
    const url = params.length ? `${baseUrl}?${params.join('&')}` : baseUrl;
    
    console.log('Loading appointments from:', url);
    
    this.http.get<any[]>(url, { headers: this.getHeaders() })
      .subscribe({
        next: (data) => {
          console.log('Appointments loaded successfully:', data);
          const today = new Date().setUTCHours(0, 0, 0, 0);
          this.appointments = data
            .filter(appt => new Date(appt.startTime).getTime() > today)
            .map(appt => ({
              id: appt._id,
              startTime: appt.startTime,
              location: this.getLocationName(appt.location)
            }))
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
        },
        error: (error) => {
          console.error('Error loading appointments:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          this.message = { text: `${this.translations.serviceError} (${error.status}: ${error.statusText || error.message})`, type: 'error' };
        }
      });
  }

  getLocationName(locationId: string): string {
    if (!this.config) return '';
    const location = this.config.locations.find(l => l.id === locationId);
    return location?.name || '';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString(this.currentLang, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric'
    });
  }

  onShowForm(): void {
    this.showForm = true;
    this.newEvent = { location: '', date: '', startTime: '' };
    this.availableSlots = [];
  }

  onLocationOrDateChange(): void {
    this.newEvent.startTime = '';
    this.availableSlots = [];

    if (this.newEvent.location && this.newEvent.date) {
      this.loadAvailableSlots();
    }
  }

  loadAvailableSlots(): void {
    this.availableSlots = this.buildDailySlots(this.newEvent.date);
  }

  private buildDailySlots(date: string): string[] {
    if (!date) {
      return [];
    }

    const [year, month, day] = date.split('-').map(Number);
    if (!year || !month || !day) {
      return [];
    }

    return [9, 14].map(hour => {
      const slot = new Date(year, month - 1, day, hour, 0, 0, 0);
      return slot.toISOString();
    });
  }

  onSaveAppointment(): void {
    if (!this.newEvent.location || !this.newEvent.date || !this.newEvent.startTime) return;

    this.loading = true;
    const createdAppointment = {
      location: this.newEvent.location,
      date: this.newEvent.date,
      startTime: this.newEvent.startTime
    };

    const body = {
      duration: this.config?.duration || 15,
      location: createdAppointment.location,
      startTime: createdAppointment.startTime
    };

    let baseUrl = `${this.apiEndpoint}/events`;
    const params: string[] = [];
    if (this.sandbox) params.push('sandbox=true');
    if (this.apiKey) params.push(`apiKey=${encodeURIComponent(this.apiKey)}`);
    const url = params.length ? `${baseUrl}?${params.join('&')}` : baseUrl;
    
    this.http.post<any>(url, body, { headers: this.getHeaders() })
      .subscribe({
        next: (response) => {
          const createdEvent = {
            id: response?._id || response?.id || undefined,
            ...createdAppointment
          };
          this.message = { text: this.translations.createSuccess, type: 'success' };
          this.emitAppointmentSavedEvent(createdEvent);
          this.hideForm();
          this.loadAppointments();
          this.loading = false;
          setTimeout(() => this.clearMessage(), 3000);
        },
        error: (error) => {
          this.message = { text: this.translations.createFail + (error.message || error.statusText), type: 'error' };
          this.loading = false;
          setTimeout(() => this.clearMessage(), 5000);
        }
      });
  }

  private emitAppointmentSavedEvent(appointment: { id?: string; location: string; date: string; startTime: string }): void {
    const detail = { appointment };

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'appointmentScheduler.saved', detail }, '*');
      }
    } catch (error) {
      console.warn('AppointmentScheduler: Unable to post message to parent window', error);
    }

    const event = new CustomEvent('appointmentScheduler.saved', { detail });
    window.dispatchEvent(event);
  }

  onCancelAppointment(id: string): void {
    if (!confirm(this.translations.cancelConfirm)) return;

    this.loading = true;
    let baseUrl = `${this.apiEndpoint}/events/${id}`;
    const params: string[] = [];
    if (this.sandbox) params.push('sandbox=true');
    if (this.apiKey) params.push(`apiKey=${encodeURIComponent(this.apiKey)}`);
    const url = params.length ? `${baseUrl}?${params.join('&')}` : baseUrl;
    
    this.http.delete(url, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.message = { text: this.translations.cancelSuccess, type: 'success' };
          this.loadAppointments();
          this.loading = false;
          setTimeout(() => this.clearMessage(), 3000);
        },
        error: (error) => {
          this.message = { text: this.translations.cancelFail + (error.message || error.statusText), type: 'error' };
          this.loading = false;
          setTimeout(() => this.clearMessage(), 5000);
        }
      });
  }

  hideForm(): void {
    this.showForm = false;
  }

  clearMessage(): void {
    this.message = null;
  }
}
