import {Component, computed, inject} from '@angular/core';
import {TranslatePipe} from "@ngx-translate/core";
import {LoaderComponent} from '../../../../../shared/components/loader/loader.component';
import {RevisionConfigService} from '../../services/revision-config.service';
import {AppRevision} from '../../models/revision';
import {RevisionTableRowComponent} from '../../components/revision-table-row/revision-table-row.component';
import {
  DataTableFilterComponent, FilterEvent,
} from '../../../../shared/components/data-table-filter/data-table-filter.component';
import {TagComponent} from '../../../../../shared/components/tag/tag.component';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {ProjectStore} from '../../../project/services/project.store';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/consts/default-table-values';
import {TableElement} from '../../../../shared/models/table.model';
import {SelectionModel} from '@angular/cdk/collections';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {RevisionStore} from '../../services/revision.store';
import {DialogMode} from '../../../../shared/enums/dialog';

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
  ]
})
export class RevisionListPageComponent {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  readonly store = inject(RevisionStore);
  readonly projectStore = inject(ProjectStore);
  readonly configService = inject(RevisionConfigService);

  readonly entities = this.store.items;
  protected gridView = this.configService.getViewMode() === 'grid';

  readonly extensionClass = computed(() => getHighestPriorityClass(this.configService.getTableFields()));

  protected isFilterOpened = true;
  protected selection = new SelectionModel<AppRevision>(true, []);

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
