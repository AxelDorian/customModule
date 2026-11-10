import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';
import { TranslationHelperService } from '../metagrid/translation-helper.service';
import {
  EOD_DEBUG,
  EOD_BASE_URL,
  FORMULAR_ID,
  EOD_MARKER,
  FIELD_LDS39,
  FIELD_SOURCERECORDID
} from './eod.constants';

/**
 * Interface for PNX display section
 */
interface PnxDisplay {
  lds39?: string[];
  [key: string]: string[] | undefined;
}

/**
 * Interface for PNX control section
 */
interface PnxControl {
  sourcerecordid?: string[];
  [key: string]: string[] | undefined;
}

/**
 * Interface for the host component structure injected by Primo
 */
interface HostComponent {
  searchResult?: {
    pnx?: {
      display?: PnxDisplay;
      control?: PnxControl;
    };
  };
}

/**
 * EOD (E-Books on Demand) Component
 * Displays a button linking to books2ebooks order form when record has 'xeod' marker in lds39.
 * Placement: After request services section in full display.
 */
@Component({
  selector: 'custom-eod',
  standalone: true,
  imports: [CommonModule],
  providers: [TranslationHelperService],
  templateUrl: './eod.component.html',
  styleUrl: './eod.component.scss'
})
export class EODComponent implements OnInit, OnDestroy {
  @Input() hostComponent: HostComponent = {};

  showEodButton = false;
  sysno = '';
  eodOrderUrl = '';
  buttonText$!: Observable<string>;
  private langChangeSubscription?: Subscription;

  constructor(private i18n: TranslationHelperService) {}

  ngOnInit(): void {
    if (EOD_DEBUG) {
      console.log('[EOD] Component initialized', { hostComponent: this.hostComponent });
    }
    
    this.updateButtonText();
    this.initializeEodButton();

    // Subscribe to language changes
    this.langChangeSubscription = this.i18n.onLangChange$.subscribe(() => {
      this.updateButtonText();
    });
  }

  ngOnDestroy(): void {
    // Unsubscribe from language changes
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  private initializeEodButton(): void {
    // Extract EOD marker from lds39
    const lds39Field = this.hostComponent?.searchResult?.pnx?.display?.[FIELD_LDS39] || [];
    const eodMarker = this.getFieldValue(lds39Field);
    
    // Extract system number from sourcerecordid
    const sourceRecordIdField = this.hostComponent?.searchResult?.pnx?.control?.[FIELD_SOURCERECORDID] || [];
    this.sysno = this.getFieldValue(sourceRecordIdField);

    if (EOD_DEBUG) {
      console.log('[EOD] Data extraction:', {
        lds39Field,
        eodMarker,
        sysno: this.sysno,
        expectedMarker: EOD_MARKER,
        markerMatch: eodMarker === EOD_MARKER,
        hasSysno: !!this.sysno
      });
    }

    // Show button only if record has EOD marker and system number
    this.showEodButton = eodMarker === EOD_MARKER && !!this.sysno;

    if (EOD_DEBUG) {
      console.log('[EOD] Button visibility:', {
        showEodButton: this.showEodButton,
        reason: !this.showEodButton 
          ? eodMarker !== EOD_MARKER 
            ? `marker mismatch: "${eodMarker}" !== "${EOD_MARKER}"`
            : 'missing sysno'
          : 'OK'
      });
    }

    if (this.showEodButton) {
      this.eodOrderUrl = `${EOD_BASE_URL}?formular_id=${FORMULAR_ID}&sys_id=${this.sysno}`;
      
      if (EOD_DEBUG) {
        console.log('[EOD] Button URL:', this.eodOrderUrl);
      }
    }
  }

  private getFieldValue(field: string[] | undefined): string {
    return field && field.length > 0 ? field[0] : '';
  }

  private updateButtonText(): void {
    this.buttonText$ = this.i18n.getI18nText('nui.customizing.eodbutton', {
      en: 'Order a digital copy',
      de: 'Eine elektronische Kopie bestellen',
      fr: 'Commander une copie électronique',
      it: 'Ordinare una copia elettronica'
    });
  }
}
         