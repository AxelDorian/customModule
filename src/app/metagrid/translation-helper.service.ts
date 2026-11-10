import { Injectable, Optional } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, map } from 'rxjs';

/**
 * Helper service for i18n translations with fallback support.
 * Centralizes translation logic to avoid duplication across components.
 */
@Injectable()
export class TranslationHelperService {
  /**
   * Observable that emits when the language changes.
   * Components can subscribe to this to reactively update translations.
   */
  get onLangChange$(): Observable<any> {
    return this.translate?.onLangChange ?? of(null);
  }

  constructor(@Optional() private translate?: TranslateService) {}

  /**
   * Gets translated text asynchronously with language fallbacks.
   * @param key Translation key (e.g., 'customizing.addon.metagrid.linksOf')
   * @param fallbacks Object with language keys (de, en, fr, it) and fallback strings
   * @returns Observable<string> with translated text or fallback
   */
  getI18nText(key: string, fallbacks: { [lang: string]: string }): Observable<string> {
    if (!this.translate) {
      // No TranslateService available, return English fallback or first available
      return of(fallbacks['en'] ?? fallbacks[Object.keys(fallbacks)[0]] ?? key);
    }

    return this.translate.get(key).pipe(
      map(value => {
        // If translation key not found (returns key itself), use fallback
        if (value === key) {
          const currentLang = this.translate!.currentLang || 'en';
          return fallbacks[currentLang] ?? fallbacks['en'] ?? key;
        }
        return value;
      })
    );
  }

  /**
   * Gets translated text synchronously with language fallbacks.
   * Use this when you need immediate string values (e.g., in templates without async pipe).
   * @param key Translation key
   * @param fallbacks Object with language keys and fallback strings
   * @returns String with translated text or fallback
   */
  getI18nTextSync(key: string, fallbacks: { [lang: string]: string }): string {
    if (!this.translate) {
      // No TranslateService, return English fallback or first available
      return fallbacks['en'] ?? fallbacks[Object.keys(fallbacks)[0]] ?? key;
    }

    // Try instant translation
    const translated = this.translate.instant(key);
    
    // If key not found, use fallback based on current language
    if (translated === key) {
      const currentLang = this.translate.currentLang || 'en';
      return fallbacks[currentLang] ?? fallbacks['en'] ?? key;
    }
    
    return translated;
  }

  /**
   * Gets the current language from TranslateService.
   * @returns Current language code ('de', 'en', 'fr', 'it') or 'en' as default
   */
  getCurrentLanguage(): 'de' | 'en' | 'fr' | 'it' {
    return (this.translate?.currentLang as 'de' | 'en' | 'fr' | 'it') || 'en';
  }
}
