import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'custom-horizontal-language-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './horizontal-language-selector.component.html',
  styleUrl: './horizontal-language-selector.component.scss'
})
export class HorizontalLanguageSelectorComponent implements OnInit {
  @Input() hostComponent?: any;
  
  languages: string[] = ['de', 'fr', 'it', 'en'];
  currentLang: string = 'en';

  constructor(private translate: TranslateService) {}

  ngOnInit(): void {
    // Get current language
    this.currentLang = this.translate.currentLang || this.translate.defaultLang || 'en';
    
    // Subscribe to language changes
    this.translate.onLangChange.subscribe((event) => {
      this.currentLang = event.lang;
    });
  }

  changeLanguage(lang: string): void {
    if (lang !== this.currentLang) {
      this.translate.use(lang);
      this.currentLang = lang;
    }
  }

  isSelected(lang: string): boolean {
    return this.currentLang === lang;
  }
}
