import {Component, inject, OnDestroy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {SourceDataActionsComponent} from '../../components/source-data-actions/source-data-actions.component';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {TabLink} from '../../../../shared/models/tab-link';
import {ENTITY_REGISTRY} from '../../../../../shared/consts/entity-registry';
import {MatTabLink, MatTabNav, MatTabNavPanel} from '@angular/material/tabs';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {SourceDataStore} from '../../services/source-data.store';

@Component({
  selector: 'app-source-data-page',
  templateUrl: './source-data-page.component.html',
  imports: [
    TranslatePipe,
    SourceDataActionsComponent,
    RouterLink,
    MatTabLink,
    MatTabNav,
    MatTabNavPanel,
    RouterLinkActive,
    RouterOutlet,
    MatButton,
    MatIcon,
  ]
})
export class SourceDataPageComponent implements OnDestroy {
  protected readonly store = inject(SourceDataStore);

  protected readonly ENTITY_REGISTRY = ENTITY_REGISTRY;

  protected readonly links: TabLink[] = [
    {path: 'details', label: `ADMIN.${ENTITY_REGISTRY.sourceData.name}.details`},
  ];

  ngOnDestroy(): void {
    this.store.selected.set(null);
  }
}
