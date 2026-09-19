import {Component, inject, signal} from '@angular/core';
import {LoaderComponent} from '../../../../../../shared/components/loader/loader.component';
import {AuditConfigService} from '../../services/audit-config.service';
import {AuditTableRowComponent} from '../../components/audit-table-row/audit-table-row.component';
import {AppAudit} from '../../models/audit';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../../shared/components/entity-list-page/entity-list-page.component';
import {ProjectStore} from '../../../../project/services/project.store';
import {getHighestPriorityClass} from '../../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS, TableElement} from '../../../../../shared/models/table.model';
import {SelectionModel} from '@angular/cdk/collections';
import {DialogMode} from '../../../../../shared/models/dialog.model';
import {APP_ROLES} from '../../../../../../core/auth/models/auth.model';
import {AuditStore} from '../../services/audit.store';
import {ListPageHeaderComponent} from '../../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-audit-list-page',
  templateUrl: './audit-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    AuditTableRowComponent,
    EntityListPageComponent,
    ListPageHeaderComponent,
  ]
})
export class AuditListPageComponent {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  readonly store = inject(AuditStore);
  readonly projectStore = inject(ProjectStore);
  readonly configService = inject(AuditConfigService);

  readonly entities = this.store.items;
  protected gridView = this.configService.getViewMode() === 'grid';

  readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  protected isFilterOpened = true;
  protected selection = new SelectionModel<AppAudit>(true, []);

  async handleFilterChange(event: FilterEvent) {
    await this.store.setFilter(event);
  }

  async switchPage(page: PageEvent) {
    await this.store.setPage(page);
  }

  async switchSort(element: TableElement) {
    await this.store.toggleSort(element);
  }
}
