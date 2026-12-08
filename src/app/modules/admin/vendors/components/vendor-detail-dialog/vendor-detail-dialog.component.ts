import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BadgeComponent } from 'app/shared/components/badge/badge.component';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { VendorsService } from '../../vendors.service';
import { Vendor } from '../../vendors.types';

export interface VendorDetailDialogData {
  vendor: Vendor;
}

@Component({
  selector: 'admin-vendor-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogComponent, BadgeComponent],
  templateUrl: './vendor-detail-dialog.component.html',
})
export class VendorDetailDialogComponent implements OnInit {
  private readonly _dialogRef = inject(
    MatDialogRef<VendorDetailDialogComponent>
  );
  private readonly _data = inject<VendorDetailDialogData>(MAT_DIALOG_DATA);
  private readonly _vendorsService = inject(VendorsService);

  protected readonly vendor = signal<Vendor | null>(this._data.vendor);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this._vendorsService.getVendor(this._data.vendor.id).subscribe({
      next: (detail) => {
        this.vendor.set(detail);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load vendor details.');
        this.loading.set(false);
      },
    });
  }

  protected close(): void {
    this._dialogRef.close();
  }
}
