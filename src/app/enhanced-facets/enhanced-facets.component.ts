import { Component, ElementRef, Input, OnInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

// Type for the host component data structure
interface FilterValue {
  count?: string;
}

interface FilterGroup {
  id?: string;
}

interface HostComponent {
  filterGroup?: FilterGroup;
  filterValue?: FilterValue;
}

@Component({
  selector: 'custom-enhanced-facets',
  standalone: true,
  imports: [],
  templateUrl: './enhanced-facets.component.html',
  styleUrl: './enhanced-facets.component.scss'
})

export class EnhancedFacetsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() hostComponent?: HostComponent;
  
  // Target facet groups that should have counts added
  private readonly TARGET_FACET_GROUPS = new Set(['tlevel', 'newrecords']);
  
  // CSS classes for the count element
  private readonly COUNT_CLASSES = ['text-italic', 'text-in-brackets', 'facet-counter', 'manual-count'];
  
  private langChangeSubscription?: Subscription;
  private retryAttempts = 0;
  private readonly MAX_RETRY_ATTEMPTS = 5;
  private readonly RETRY_DELAY = 200;

  constructor(
    private elementRef: ElementRef,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    // This component is instantiated once per facet value
    // The host component should have the facet data
    setTimeout(() => {
      this.addCountToFacet();
    }, 0);

    // Subscribe to language changes - when language changes, facets are re-rendered
    // and we need to re-add the counts
    this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
      // Reset retry counter on language change
      this.retryAttempts = 0;
      // Add delay to allow DOM to re-render after language change
      this.retryAddCountWithBackoff();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Re-add count when hostComponent changes
    if (changes['hostComponent'] && !changes['hostComponent'].firstChange) {
      setTimeout(() => {
        this.addCountToFacet();
      }, 0);
    }
  }

  ngOnDestroy(): void {
    // Clean up the subscription when component is destroyed
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  /**
   * Retry adding count with exponential backoff to handle DOM re-rendering delays
   */
  private retryAddCountWithBackoff(): void {
    setTimeout(() => {
      const success = this.addCountToFacet();
      
      // If failed and haven't exceeded max retries, try again with longer delay
      if (!success && this.retryAttempts < this.MAX_RETRY_ATTEMPTS) {
        this.retryAttempts++;
        this.retryAddCountWithBackoff();
      }
    }, this.RETRY_DELAY * (this.retryAttempts + 1));
  }

  private addCountToFacet(): boolean {
    try {
      // Check if this is a target facet group using Set for O(1) lookup
      const filterGroupId = this.hostComponent?.filterGroup?.id;
      if (!filterGroupId || !this.TARGET_FACET_GROUPS.has(filterGroupId)) {
        return false;
      }

      // Get count from hostComponent.filterValue.count
      const countStr = this.hostComponent?.filterValue?.count;
      if (!countStr) {
        return false;
      }

      const count = parseInt(countStr, 10);
      if (isNaN(count) || count <= 0) {
        return false;
      }

      // Find the facet button in the DOM
      const hostElement = this.elementRef.nativeElement as HTMLElement;
      const facetButton = this.findFacetButton(hostElement);
      
      if (!facetButton) {
        return false;
      }

      const labelSpan = facetButton.querySelector('.mdc-button__label');
      if (!labelSpan) {
        return false;
      }

      // Remove existing manual count if present (e.g., after language change)
      const existingCount = facetButton.querySelector('.manual-count');
      if (existingCount) {
        existingCount.remove();
      }

      // Create and append count span
      const countSpan = this.createCountElement(count);
      labelSpan.appendChild(countSpan);
      return true;
    } catch (error) {
      console.error('EnhancedFacets: Error adding count', error);
      return false;
    }
  }

  /**
   * Find the facet button element by traversing up the DOM tree
   */
  private findFacetButton(hostElement: HTMLElement): Element | null {
    let facetButton = hostElement.parentElement?.querySelector('button.facet-name');
    
    // If not found, try going up one more level
    if (!facetButton) {
      facetButton = hostElement.parentElement?.parentElement?.querySelector('button.facet-name') ?? null;
    }
    
    return facetButton ?? null;
  }

  /**
   * Create the count span element with proper styling
   */
  private createCountElement(count: number): HTMLSpanElement {
    const countSpan = document.createElement('span');
    countSpan.classList.add(...this.COUNT_CLASSES);
    countSpan.style.paddingLeft = '8px';
    countSpan.style.fontSize = '0.9em';
    countSpan.style.color = '#666';
    countSpan.textContent = `(${count.toLocaleString()})`;
    return countSpan;
  }
}