import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EODComponent } from './eod.component';

describe('EODComponent', () => {
  let component: EODComponent;
  let fixture: ComponentFixture<EODComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EODComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EODComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
