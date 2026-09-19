 import {Component, inject, OnInit, signal} from '@angular/core';
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {SubjectConfigService} from '../../services/subject-config.service';
import {SubjectDialogService} from '../../services/subject-dialog.service';
import {SubjectTableRowComponent} from '../../components/subject-table-row/subject-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {SubjectAssignGroupComponent} from '../../components/subject-assign-group/subject-assign-group.component';
 import {MatButton} from '@angular/material/button';
 import {MatIcon} from '@angular/material/icon';
 import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
 import {TranslatePipe} from '@ngx-translate/core';
 import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
 import {PageEvent} from '@angular/material/paginator';
 import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
 import {TableElement} from '../../../../shared/models/table.model';
 import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
 import {SubjectStore} from '../../services/subject.store';
 import {SubjectDialogMode} from '../../enums/dialog';
 import {ProjectStore} from '../../../project/services/project.store';
 import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-subject-list-page',
  templateUrl: './subject-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    SubjectTableRowComponent,
    EntityListPageComponent,
    SubjectAssignGroupComponent,
    MatButton,
    MatIcon,
    PermissionDirective,
    TranslatePipe,
    ListPageHeaderComponent,
  ]
})
export class SubjectListPageComponent implements OnInit {
  protected readonly SubjectDialogMode = SubjectDialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(SubjectStore);
  protected readonly projectStore = inject(ProjectStore);
  protected readonly configService = inject(SubjectConfigService);
  private readonly dialogService = inject(SubjectDialogService);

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

  protected async openDialog(dialogMode: SubjectDialogMode): Promise<void> {
    await this.dialogService.openDialog(dialogMode);
  }
}


