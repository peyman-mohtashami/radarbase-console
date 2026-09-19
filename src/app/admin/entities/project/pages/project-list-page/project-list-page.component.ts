import {Component, inject, OnInit, signal} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {ProjectConfigService} from '../../services/project-config.service';
import {ProjectDialogService} from '../../services/project-dialog.service';
import {ProjectTableRowComponent} from '../../components/project-table-row/project-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {PageEvent} from '@angular/material/paginator';
import {TableElement} from '../../../../shared/models/table.model';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {ProjectStore} from '../../services/project.store';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-project-list-page',
  templateUrl: './project-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    ProjectTableRowComponent,
    EntityListPageComponent,
    MatButton,
    MatIcon,
    MatIconButton,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class ProjectListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(ProjectStore);
  protected readonly configService = inject(ProjectConfigService);
  private readonly dialogService = inject(ProjectDialogService);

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

  toggleViewMode(): void {
    this.configService.setViewMode(this.configService.getViewMode() === 'grid' ? 'list' : 'grid');
  }

  protected async openDialog(dialogMode: DialogMode): Promise<void> {
    await this.dialogService.openDialog(dialogMode);
  }
}
