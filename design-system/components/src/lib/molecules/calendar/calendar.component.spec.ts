import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarComponent } from './calendar.component';
import { TranslateModule } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('CalendarComponent', () => {
  let component: CalendarComponent;
  let fixture: ComponentFixture<CalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarComponent, TranslateModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the current month by default', () => {
    const today = new Date();
    expect(component.viewDate().month).toBe(today.getMonth());
    expect(component.viewDate().year).toBe(today.getFullYear());
  });

  it('should navigate to previous month', () => {
    const initialMonth = component.viewDate().month;
    component.prevMonth();
    expect(component.viewDate().month).toBe(initialMonth === 0 ? 11 : initialMonth - 1);
  });

  it('should navigate to next month', () => {
    const initialMonth = component.viewDate().month;
    component.nextMonth();
    expect(component.viewDate().month).toBe(initialMonth === 11 ? 0 : initialMonth + 1);
  });

  it('should emit valueChange when a date is selected', () => {
    const emitSpy = vi.spyOn(component.valueChange, 'emit');
    const day = { day: 15, month: 5, year: 2024, isCurrentMonth: true };
    component.selectDate(day);
    expect(emitSpy).toHaveBeenCalledWith('2024-06-15');
  });

  it('should not emit valueChange when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.valueChange, 'emit');
    const day = { day: 15, month: 5, year: 2024, isCurrentMonth: true };
    component.selectDate(day);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  describe('Range Selection', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('selectionMode', 'range');
    });

    it('should emit rangeValueChange with start date when nothing is selected', () => {
      const emitSpy = vi.spyOn(component.rangeValueChange, 'emit');
      const day = { day: 10, month: 5, year: 2024, isCurrentMonth: true };
      component.selectDate(day);
      expect(emitSpy).toHaveBeenCalledWith({ start: '2024-06-10', end: null });
    });

    it('should emit rangeValueChange with end date when start is already selected', () => {
      fixture.componentRef.setInput('rangeValue', { start: '2024-06-10', end: null });
      const emitSpy = vi.spyOn(component.rangeValueChange, 'emit');
      const day = { day: 15, month: 5, year: 2024, isCurrentMonth: true };
      component.selectDate(day);
      expect(emitSpy).toHaveBeenCalledWith({ start: '2024-06-10', end: '2024-06-15' });
    });

    it('should swap dates if end is before start', () => {
      fixture.componentRef.setInput('rangeValue', { start: '2024-06-15', end: null });
      const emitSpy = vi.spyOn(component.rangeValueChange, 'emit');
      const day = { day: 10, month: 5, year: 2024, isCurrentMonth: true };
      component.selectDate(day);
      expect(emitSpy).toHaveBeenCalledWith({ start: '2024-06-10', end: '2024-06-15' });
    });

    it('should reset range when selecting a third date', () => {
      fixture.componentRef.setInput('rangeValue', { start: '2024-06-10', end: '2024-06-15' });
      const emitSpy = vi.spyOn(component.rangeValueChange, 'emit');
      const day = { day: 20, month: 5, year: 2024, isCurrentMonth: true };
      component.selectDate(day);
      expect(emitSpy).toHaveBeenCalledWith({ start: '2024-06-20', end: null });
    });

    it('should identify range start, end and in-between days', () => {
      fixture.componentRef.setInput('rangeValue', { start: '2024-06-10', end: '2024-06-15' });
      component.currentDate.set(new Date(2024, 5, 1)); // June 2024
      
      const days = component.days();
      const day10 = days.find(d => d.day === 10 && d.isCurrentMonth);
      const day12 = days.find(d => d.day === 12 && d.isCurrentMonth);
      const day15 = days.find(d => d.day === 15 && d.isCurrentMonth);
      const day20 = days.find(d => d.day === 20 && d.isCurrentMonth);

      expect(day10?.isRangeStart).toBe(true);
      expect(day15?.isRangeEnd).toBe(true);
      expect(day12?.isInRange).toBe(true);
      expect(day20?.isInRange).toBe(false);
    });
  });

  describe('ControlValueAccessor', () => {
    it('should set internal value when writeValue is called (single)', () => {
      component.writeValue('2024-06-15');
      expect(component.internalValue()).toBe('2024-06-15');
    });

    it('should set internal value when writeValue is called (range)', () => {
      fixture.componentRef.setInput('selectionMode', 'range');
      const range = { start: '2024-06-10', end: '2024-06-15' };
      component.writeValue(range);
      expect(component.internalValue()).toEqual(range);
    });

    it('should call onChange when a date is selected (single)', () => {
      const onChangeSpy = vi.fn();
      component.registerOnChange(onChangeSpy);
      const day = { day: 15, month: 5, year: 2024, isCurrentMonth: true };
      component.selectDate(day);
      expect(onChangeSpy).toHaveBeenCalledWith('2024-06-15');
    });

    it('should call onChange when a range is updated (range)', () => {
      fixture.componentRef.setInput('selectionMode', 'range');
      const onChangeSpy = vi.fn();
      component.registerOnChange(onChangeSpy);
      
      // Select start
      component.selectDate({ day: 10, month: 5, year: 2024, isCurrentMonth: true });
      expect(onChangeSpy).toHaveBeenCalledWith({ start: '2024-06-10', end: null });

      // Select end
      component.selectDate({ day: 15, month: 5, year: 2024, isCurrentMonth: true });
      expect(onChangeSpy).toHaveBeenCalledWith({ start: '2024-06-10', end: '2024-06-15' });
    });

    it('should handle setDisabledState', () => {
      component.setDisabledState(true);
      expect(component.isDisabled()).toBe(true);
    });
  });

  describe('Validation', () => {
    it('should return null (valid) for single mode', () => {
      fixture.componentRef.setInput('selectionMode', 'single');
      expect(component.validate(null as any)).toBeNull();
    });

    it('should return error if range is incomplete', () => {
      fixture.componentRef.setInput('selectionMode', 'range');
      component.internalValue.set({ start: '2024-06-10', end: null });
      const result = component.validate(null as any);
      expect(result).toEqual({ incompleteRange: true });
    });

    it('should return null if range is complete', () => {
      fixture.componentRef.setInput('selectionMode', 'range');
      component.internalValue.set({ start: '2024-06-10', end: '2024-06-15' });
      expect(component.validate(null as any)).toBeNull();
    });

    it('should return null if range is empty', () => {
      fixture.componentRef.setInput('selectionMode', 'range');
      component.internalValue.set(null);
      expect(component.validate(null as any)).toBeNull();
    });
  });
});
