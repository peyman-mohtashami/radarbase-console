import {Component, inject, signal, OnInit} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {UserConfigService} from '../../services/user-config.service';
import {UserDialogService} from '../../services/user-dialog.service';
import {UserDialogMode} from '../../models/user';
import {UserTableRowComponent} from '../../components/user-table-row/user-table-row.component';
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
import {MIN_ENTITIES_FOR_FILTERS, TableElement} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {UserStore} from '../../services/user.store';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-user-list-page',
  templateUrl: './user-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    UserTableRowComponent,
    EntityListPageComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class UserListPageComponent implements OnInit {
  protected readonly UserDialogMode = UserDialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(UserStore);
  protected readonly configService = inject(UserConfigService);
  private readonly dialogService = inject(UserDialogService);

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

  protected async openDialog(dialogMode: UserDialogMode): Promise<void> {
    await this.dialogService.openDialog(dialogMode);
  }
}
