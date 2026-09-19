import {Component, computed, inject, OnInit, signal} from '@angular/core';
import { DialogMode } from '../../../../shared/models/dialog.model';
import {ReactiveFormsModule} from "@angular/forms";
import {LoaderComponent} from "../../../../../shared/components/loader/loader.component";
import {TranslatePipe} from "@ngx-translate/core";
import {MatButton} from "@angular/material/button";
import {ConfigTableRowComponent} from "../../components/config-table-row/config-table-row.component";
import {
  DataTableFilterComponent, FilterEvent,
} from "../../../../shared/components/data-table-filter/data-table-filter.component";
import {ConfigConfigService} from "../../services/config-config.service";
import {ConfigDialogService} from "../../services/config-dialog.service";
import {MatIcon} from '@angular/material/icon';
import {EntityListPageComponent} from '../../../../shared/components/entity-list-page/entity-list-page.component';
import {MIN_ENTITIES_FOR_FILTERS} from '../../../../shared/models/table.model';
import {PermissionDirective} from '../../../../../core/auth/directives/show-if-has-role.directive';
import {getHighestPriorityClass} from '../../../../shared/utils/table-extension.util';
import {PageEvent} from '@angular/material/paginator';
import {TableElement} from '../../../../shared/models/table.model';
import {APP_ROLES} from '../../../../../core/auth/models/auth.model';
import {ConfigStore} from '../../services/config.store';
import {ListPageHeaderComponent} from '../../../../shared/components/list-page-header/list-page-header.component';

@Component({
  selector: 'app-config-list-page',
  templateUrl: './config-list-page.component.html',
  imports: [
    LoaderComponent,
    TranslatePipe,
    ReactiveFormsModule,
    ConfigTableRowComponent,
    DataTableFilterComponent,
    MatButton,
    MatIcon,
    EntityListPageComponent,
    PermissionDirective,
    ListPageHeaderComponent,
  ]
})
export class ConfigListPageComponent implements OnInit {
  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
  protected readonly MIN_ENTITIES_FOR_FILTERS = MIN_ENTITIES_FOR_FILTERS;

  protected readonly store = inject(ConfigStore);
  protected readonly configService = inject(ConfigConfigService);
  private dialogService = inject(ConfigDialogService);

  protected readonly extensionClass = signal(getHighestPriorityClass(this.configService.getTableFields()));

  isChanged = computed(() => {
    return this.store.differences().length;
  });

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

  async openPublishDialog(mode: "discard" | "publish"): Promise<void> {
    await this.dialogService.openPublishDialog(mode);
  }

  protected showHistory(): void {
    // TODO
  }
}
