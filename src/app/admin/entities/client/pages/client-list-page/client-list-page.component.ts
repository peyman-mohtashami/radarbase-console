import {Component, inject, signal, OnInit} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {ClientConfigService} from '../../services/client-config.service';
import {ClientDialogService} from '../../services/client-dialog.service';
import {ClientTableRowComponent} from '../../components/client-table-row/client-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {TableElement} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {ClientStore} from '../../services/client.store';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-client-list-page',
  templateUrl: './client-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    ClientTableRowComponent,
    EntityListPageComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class ClientListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(ClientStore);
  protected readonly configService = inject(ClientConfigService);
  private readonly dialogService = inject(ClientDialogService);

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
