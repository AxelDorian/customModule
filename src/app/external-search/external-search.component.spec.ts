import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ExternalSearchComponent } from './external-search.component';
import { getSearchTargetsForBuild } from './external-search.constants';

describe('ExternalSearchComponent', () => {
  let component: ExternalSearchComponent;
  let fixture: ComponentFixture<ExternalSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExternalSearchComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the Helveticat target in the Helveticat build', () => {
    const targets = getSearchTargetsForBuild('/nde/custom/41SNL_51_INST-helveticat_nde');

    expect(targets.some(target => target.name === 'Helveticat')).toBeFalse();
  });

  it('should keep the Helveticat target in other builds', () => {
    const targets = getSearchTargetsForBuild('/nde/custom/41SNL_54_INST-bsg_nde');

    expect(targets.some(target => target.name === 'Helveticat')).toBeTrue();
  });

  it('should hide the BSG target in the BSG build', () => {
    const targets = getSearchTargetsForBuild('/nde/custom/41SNL_54_INST-bsg_nde');

    expect(targets.some(target => target.name === 'BSG')).toBeFalse();
  });

  it('should keep the BSG target in other builds', () => {
    const targets = getSearchTargetsForBuild('/nde/custom/41SNL_51_INST-helveticat_nde');

    expect(targets.some(target => target.name === 'BSG')).toBeTrue();
  });

  it('should hide BSG, Helveticat, and Posters targets in the Helveticall build', () => {
    const targets = getSearchTargetsForBuild('/nde/custom/41SNL_51_INST-helveticall_nde');
    const targetNames = targets.map(target => target.name);

    expect(targetNames).not.toContain('BSG');
    expect(targetNames).not.toContain('Helveticat');
    expect(targetNames).not.toContain('Posters');
    expect(targetNames).toContain('swisscovery');
  });

  it('should hide when no-results is present in DOM', fakeAsync(() => {
    const noResultsDiv = document.createElement('div');
    noResultsDiv.classList.add('no-results-container');
    document.body.appendChild(noResultsDiv);

    component.ngAfterViewInit();
    tick(0);

    expect(component.primoHasResults).toBe(false);

    document.body.removeChild(noResultsDiv);
  }));
});
