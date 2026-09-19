import {Component, inject, signal} from '@angular/core';
import {LoaderComponent} from '../../../../../../shared/components/loader/loader.component';
import {LogConfigService} from '../../services/log-config.service';
import {AppLog} from '../../models/log';
import {LogTableRowComponent} from '../../components/log-table-row/log-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../../shared/components/data-table-filter/data-table-filter.component';
import {EntityListPageComponent} from '../../../../../shared/components/entity-list-page/entity-list-page.component';
import {getHighestPriorityClass} from '../../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS, TableElement} from '../../../../../shared/models/table.model';
import {SelectionModel} from '@angular/cdk/collections';
import {DialogMode} from '../../../../../shared/models/dialog.model';
import {APP_ROLES} from '../../../../../../core/auth/models/auth.model';
import {LogStore} from '../../services/log.store';
import {ListPageHeaderComponent} from '../../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-log-list-page',
  templateUrl: './log-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    LogTableRowComponent,
    EntityListPageComponent,
    ListPageHeaderComponent,
  ]
})
export class LogListPageComponent {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  readonly store = inject(LogStore);
  readonly configService = inject(LogConfigService);

  readonly entities = this.store.items;
  protected gridView = this.configService.getViewMode() === 'grid';

  readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  protected isFilterOpened = true;
  protected selection = new SelectionModel<AppLog>(true, []);

  handleFilterChange(event: FilterEvent) {
    this.store.setFilter(event);
  }

  switchPage(page: PageEvent) {
    this.store.setPage(page);
  }

  switchSort(element: TableElement) {
    this.store.toggleSort(element);
  }
}
