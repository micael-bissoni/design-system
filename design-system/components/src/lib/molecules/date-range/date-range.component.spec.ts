import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateRangeComponent } from './date-range.component';
import { TranslateModule } from '@ngx-translate/core';
import { ReactiveFormsModule } from '@angular/forms';

describe('DateRangeComponent', () => {
  let component: DateRangeComponent;
  let fixture: ComponentFixture<DateRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateRangeComponent, TranslateModule.forRoot(), ReactiveFormsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DateRangeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update internal value when writeValue is called', () => {
    const newValue = { start: '2024-01-01', end: '2024-12-31' };
    component.writeValue(newValue);
    expect(component.internalValue()).toEqual(newValue);
  });

  it('should call onChange and onTouched when value changes', () => {
    const onChangeSpy = jest.fn();
    const onTouchedSpy = jest.fn();
    component.registerOnChange(onChangeSpy);
    component.registerOnTouched(onTouchedSpy);

    const newValue = { start: '2024-01-01', end: '2024-12-31' };
    component.onDateChange('start', '2024-01-01');
    component.onDateChange('end', '2024-12-31');

    expect(onChangeSpy).toHaveBeenCalledWith(newValue);
    expect(onTouchedSpy).toHaveBeenCalled();
  });

  it('should handle disabled state', () => {
    component.setDisabledState(true);
    expect(component.internalDisabled()).toBe(true);
  });
});
