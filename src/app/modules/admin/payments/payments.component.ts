import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardComponent } from 'app/shared/components/card/card.component';
import { PageHeaderComponent } from 'app/shared/components/page-header/page-header.component';

@Component({
  selector: 'admin-payments',
  standalone: true,
  templateUrl: './payments.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, CardComponent],
})
export class PaymentsComponent {}
