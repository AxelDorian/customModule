import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetagridComponent } from './metagrid.component';

describe('MetagridComponent', () => {
  let component: MetagridComponent;
  let fixture: ComponentFixture<MetagridComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MetagridComponent]
    });
    fixture = TestBed.createComponent(MetagridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
