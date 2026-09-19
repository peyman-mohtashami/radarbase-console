import {Component, inject, signal} from '@angular/core';
import {TranslatePipe} from "@ngx-translate/core";
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {RevisionConfigService} from '../../services/revision-config.service';
import {RevisionTableRowComponent} from '../../components/revision-table-row/revision-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {TagComponent} from '../../../../../shared/components/tag/tag.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {TableElement} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {RevisionStore} from '../../services/revision.store';
import {DialogMode} from '../../../../shared/models/dialog.model';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-revision-list-page',
  templateUrl: './revision-list-page.component.html',
  imports: [
    DataTableFilterComponent,
    LoaderComponent,
    TranslatePipe,
    RevisionTableRowComponent,
    TagComponent,
    EntityListPageComponent,
    ListPageHeaderComponent,
  ]
})
export class RevisionListPageComponent {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(RevisionStore);
  protected readonly configService = inject(RevisionConfigService);

  protected readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  async handleFilterChange(event: FilterEvent): Promise<void> {
    await this.store.setFilter(event);
  }

  async switchPage(page: PageEvent): Promise<void> {
    await this.store.setPage(page);
  }

  async switchSort(element: TableElement): Promise<void> {
    await this.store.toggleSort(element);
  }
}
