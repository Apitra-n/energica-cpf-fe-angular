import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlarmManagement } from './alarm-management';

describe('AlarmManagement', () => {
  let component: AlarmManagement;
  let fixture: ComponentFixture<AlarmManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AlarmManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(AlarmManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
