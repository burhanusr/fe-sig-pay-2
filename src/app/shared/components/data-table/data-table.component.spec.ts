import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DataTableComponent } from './data-table.component';

describe('DataTableComponent', () => {
  it('should emit sortChange with toggled direction and pageChange with perPage', () => {
    const component = TestBed.runInInjectionContext(() => new DataTableComponent()) as unknown as {
      _toggleSort: (field: string) => void;
      _goToPage: (page: number, perPage: number) => void;
      sortChange: { emit: (v: unknown) => void };
      pageChange: { emit: (v: unknown) => void };
    };

    const sortSpy = vi.spyOn(component.sortChange, 'emit');
    const pageSpy = vi.spyOn(component.pageChange, 'emit');

    component._toggleSort('createdAt');
    expect(sortSpy).toHaveBeenCalledWith({ sortField: 'createdAt', sortDirection: 'asc' });

    component._goToPage(2, 25);
    expect(pageSpy).toHaveBeenCalledWith({ page: 2, perPage: 25 });
  });
});
