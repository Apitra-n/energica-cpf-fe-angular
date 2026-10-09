import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiControl } from './ai-control';

describe('AiControl', () => {
  let component: AiControl;
  let fixture: ComponentFixture<AiControl>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AiControl],
    }).compileComponents();

    fixture = TestBed.createComponent(AiControl);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
