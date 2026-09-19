import {Component, inject, signal, OnInit} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {SourceDataTableRowComponent} from '../../components/source-data-table-row/source-data-table-row.component';
import {SourceDataConfigService} from '../../services/source-data-config.service';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {TableElement} from '../../../../shared/models/table.model';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {SourceDataStore} from '../../services/source-data.store';
import {SourceDataDialogService} from '../../services/source-data-dialog.service';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-source-data-list-page',
  templateUrl: './source-data-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    SourceDataTableRowComponent,
    EntityListPageComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class SourceDataListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(SourceDataStore);
  protected readonly configService = inject(SourceDataConfigService);
  private readonly dialogService = inject(SourceDataDialogService);

  protected readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  ngOnInit(): void {
    void this.dialogService.restorePendingDialog();
  }

  async handleFilterChange(event: FilterEvent): Promise<void> {
    await this.store.setFilter(event);
  }

  async switchPage(page: PageEvent): Promise<void> {
    await this.store.setPage(page);
  }

  async switchSort(element: TableElement): Promise<void> {
    await this.store.toggleSort(element);
  }

  protected async openDialog(dialogMode: DialogMode): Promise<void> {
    await this.dialogService.openDialog(dialogMode);
  }
}
