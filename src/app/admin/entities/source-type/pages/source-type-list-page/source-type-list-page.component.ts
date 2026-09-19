import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {SourceTypeDialogService} from '../../services/source-type-dialog.service';
import {SourceTypeConfigService} from '../../services/source-type-config.service';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {SourceTypeTableRowComponent} from '../../components/source-type-table-row/source-type-table-row.component';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS, TableElement} from '../../../../shared/models/table.model';

import {SourceTypeStore} from '../../services/source-type.store';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-source-type-list-page',
  templateUrl: './source-type-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    EntityListPageComponent,
    SourceTypeTableRowComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class SourceTypeListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(SourceTypeStore);
  protected readonly configService = inject(SourceTypeConfigService);
  private readonly dialogService = inject(SourceTypeDialogService);

  protected readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  ngOnInit(): void {
    void this.dialogService.restorePendingDialog();
  }

  handleFilterChange(event: FilterEvent): void {
    this.store.setFilter(event);
  }

  switchPage(page: PageEvent): void {
    this.store.setPage(page);
  }

  switchSort(element: TableElement): void {
    this.store.toggleSort(element);
  }

  protected async openDialog(dialogMode: DialogMode): Promise<void> {
    await this.dialogService.openDialog(dialogMode);
  }
}
