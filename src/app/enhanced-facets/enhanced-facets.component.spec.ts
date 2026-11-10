import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnhancedFacetsComponent } from './enhanced-facets.component';

describe('EnhancedFacetsComponent', () => {
  let component: EnhancedFacetsComponent;
  let fixture: ComponentFixture<EnhancedFacetsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnhancedFacetsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnhancedFacetsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
