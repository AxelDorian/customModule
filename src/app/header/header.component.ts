import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { AssetBaseService } from '../services/asset-base.service';

interface HeaderContent {
  first: string;
  second: string;
  logoAlt: string;
}

interface HeaderConfig {
  baseUrl: string;
  vid: string;
  externalLinks: Record<string, string>;
  headerLinks: Record<string, HeaderContent>;
}

const HEADER_CONFIGS: Record<string, HeaderConfig> = {
  helveticat: {
    baseUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_51_INST:helveticat_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Helveticat', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'Logo admin' },
      fr: { first: 'Helveticat', second: 'Bibliothèque nationale suisse BN', logoAlt: 'Logo admin' },
      it: { first: 'Helveticat', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'Logo admin' },
      en: { first: 'Helveticat', second: 'Swiss National Library NL', logoAlt: 'Logo admin' }
    }
  },
  helveticall: {
    baseUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_51_INST:helveticall_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Helveticall', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'Logo admin' },
      fr: { first: 'Helveticall', second: 'Bibliothèque nationale suisse BN', logoAlt: 'Logo admin' },
      it: { first: 'Helveticall', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'Logo admin' },
      en: { first: 'Helveticall', second: 'Swiss National Library NL', logoAlt: 'Logo admin' }
    }
  },
  swissbook: {
    baseUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_51_INST:swissbook_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Das Schweizer Buch. Die Nationalbibliografie', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'Swissbook logo' },
      fr: { first: 'Le Livre suisse. La bibliographie nationale', second: 'Bibliothèque nationale suisse BN', logoAlt: 'Swissbook logo' },
      it: { first: 'Il Libro svizzero. La bibliografia nazionale', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'Swissbook logo' },
      en: { first: 'The Swiss Book. The National Bibliography', second: 'Swiss National Library NL', logoAlt: 'Swissbook logo' }
    }
  },
  music: {
    baseUrl: 'https://nb-helveticat.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_51_INST:music_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Das Schweizer Buch - Musiknoten. Die Nationalbibliografie', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'Music logo' },
      fr: { first: 'Le Livre suisse - Partitions musicales. La bibliographie nationale', second: 'Bibliothèque nationale suisse BN', logoAlt: 'Music logo' },
      it: { first: 'Il Libro svizzero - Partiture musicali. La bibliografia nazionale', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'Music logo' },
      en: { first: 'The Swiss Book - Musical scores. The National Bibliography', second: 'Swiss National Library NL', logoAlt: 'Music logo' }
    }
  },
  bsg: {
    baseUrl: 'https://nb-bsg.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_54_INST:bsg_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Bibliographie der Schweizergeschichte', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'BSG logo' },
      fr: { first: 'Bibliographie de l\'histoire suisse', second: 'Bibliothèque nationale suisse BN', logoAlt: 'BSG logo' },
      it: { first: 'Bibliografia della storia svizzera', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'BSG logo' },
      en: { first: 'Bibliography of Swiss History', second: 'Swiss National Library NL', logoAlt: 'BSG logo' }
    }
  },
  posters: {
    baseUrl: 'https://nb-posters.primo.exlibrisgroup.com/nde/home',
    vid: '41SNL_53_INST:posters_nde',
    externalLinks: {
      de: 'https://www.nb.admin.ch/snl/de/home.html',
      fr: 'https://www.nb.admin.ch/snl/fr/home.html',
      it: 'https://www.nb.admin.ch/snl/it/home.html',
      en: 'https://www.nb.admin.ch/snl/en/home.html'
    },
    headerLinks: {
      de: { first: 'Schweizer Plakatsammlungen', second: 'Schweizerische Nationalbibliothek NB', logoAlt: 'Swiss Poster Collections logo' },
      fr: { first: 'Collections suisses d\'affiches', second: 'Bibliothèque nationale suisse BN', logoAlt: 'Swiss Poster Collections logo' },
      it: { first: 'Collezioni svizzere di manifesti', second: 'Biblioteca nazionale svizzera BN', logoAlt: 'Swiss Poster Collections logo' },
      en: { first: 'Swiss Poster Collections', second: 'Swiss National Library NL', logoAlt: 'Swiss Poster Collections logo' }
    }
  }
};

@Component({
  selector: 'custom-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentLang: string = 'en';
  private langChangeSubscription?: Subscription;
  private readonly configName = this.getViewName();
  private readonly config = HEADER_CONFIGS[this.configName] ?? HEADER_CONFIGS['helveticat'];

  constructor(
    private translate: TranslateService,
    private assetBaseService: AssetBaseService
  ) {}

  ngOnInit(): void {
    this.currentLang = this.translate.currentLang || this.translate.defaultLang || 'en';

    this.langChangeSubscription = this.translate.onLangChange.subscribe((event) => {
      this.currentLang = event.lang;
    });
  }

  ngOnDestroy(): void {
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  private getViewName(): string {
    const host = (window.location.hostname || '').toLowerCase();
    const href = (window.location.href || '').toLowerCase();
    const vid = (new URLSearchParams(window.location.search).get('vid') || '').toLowerCase();

    if (vid.includes('posters_nde') || href.includes('posters') || host.includes('nb-posters')) return 'posters';
    if (vid.includes('bsg_nde') || href.includes('bsg') || host.includes('nb-bsg')) return 'bsg';
    if (vid.includes('swissbook_nde') || href.includes('swissbook')) return 'swissbook';
    if (vid.includes('music_nde') || href.includes('music')) return 'music';
    if (vid.includes('helveticall_nde') || href.includes('helveticall')) return 'helveticall';
    if (vid.includes('helveticat_nde') || href.includes('helveticat')) return 'helveticat';

    return 'helveticat';
  }

  getHomeUrl(lang?: string): string {
    const selectedLang = lang || this.currentLang;
    return `${this.config.baseUrl}?vid=${this.config.vid}&lang=${selectedLang}`;
  }

  getLogoPath(): string {
    return this.assetBaseService.resolveAssetUrl('assets/images/library-logo.png');
  }

  getExternalLink(): string {
    return this.config.externalLinks[this.currentLang] || this.config.externalLinks['en'];
  }

  getCurrentContent(): HeaderContent {
    return this.config.headerLinks[this.currentLang] || this.config.headerLinks['en'];
  }
}
