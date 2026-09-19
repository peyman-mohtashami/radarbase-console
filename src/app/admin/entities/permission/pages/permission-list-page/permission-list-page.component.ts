import {Component, inject, signal, OnInit} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {PermissionConfigService} from '../../services/permission-config.service';
import {PermissionDialogService} from '../../services/permission-dialog.service';
import {PermissionTableRowComponent} from '../../components/permission-table-row/permission-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {AuthService} from '../../../../../core/auth/services/auth.service';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {ProjectStore} from '../../../project/services/project.store';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {TableElement} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {PermissionStore} from '../../services/permission.store';
import {OrganizationStore} from '../../../organization/services/organization.store';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-permission-list-page',
  templateUrl: './permission-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    PermissionTableRowComponent,
    EntityListPageComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class PermissionListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(PermissionStore);
  private projectStore = inject(ProjectStore);
  private organizationStore = inject(OrganizationStore);
  protected configService = inject(PermissionConfigService);
  private dialogService = inject(PermissionDialogService);
  protected authService = inject(AuthService);

  protected readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  protected readonly projectId = this.projectStore.selected()?.projectName;
  protected readonly organizationId = this.organizationStore.selected()?.name;

  ngOnInit(): void {
    this.store.selected.set(null);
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

  protected async openDialog(dialogMode: DialogMode) {
    await this.dialogService.openDialog(dialogMode);
  }
}
