import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ExternalSearchComponent } from './external-search.component';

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
