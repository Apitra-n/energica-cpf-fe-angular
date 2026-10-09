import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlarmTaskDialog } from './alarm-task-dialog';

describe('AlarmTaskDialog', () => {
  let component: AlarmTaskDialog;
  let fixture: ComponentFixture<AlarmTaskDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AlarmTaskDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(AlarmTaskDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
