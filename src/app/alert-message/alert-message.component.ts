import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

interface AlertTranslations {
  message: string;
  icon: string;
}

@Component({
  selector: 'app-alert-message',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert-message.component.html',
  styleUrl: './alert-message.component.scss'
})
export class AlertMessageComponent implements OnInit, OnDestroy {
  @Input() hostComponent?: any;
  
  currentMessage: string = '';
  currentIcon: string = '🚫';
  private langChangeSubscription?: Subscription;

  private readonly translations: Record<string, AlertTranslations> = {
    en: {
      message: 'The library will be exceptionally closed on [DATE]. We apologize for any inconvenience.',
      icon: '🚫'
    },
    de: {
      message: 'Die Bibliothek ist am [DATE] ausnahmsweise geschlossen. Wir entschuldigen uns für die Unannehmlichkeiten.',
      icon: '🚫'
    },
    fr: {
      message: 'La bibliothèque sera exceptionnellement fermée le [DATE]. Nous nous excusons pour la gêne occasionnée.',
      icon: '🚫'
    },
    it: {
      message: 'La biblioteca sarà eccezionalmente chiusa il [DATE]. Ci scusiamo per il disagio.',
      icon: '🚫'
    }
  };

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    this.updateMessage();
    
    // Subscribe to language changes
    this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
      this.updateMessage();
    });
  }

  ngOnDestroy(): void {
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  private updateMessage(): void {
    const currentLang = this.translate.currentLang || this.translate.defaultLang || 'en';
    const translation = this.translations[currentLang] || this.translations['en'];
    this.currentMessage = translation.message;
    this.currentIcon = translation.icon;
  }
}
