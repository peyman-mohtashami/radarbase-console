import {Component, inject, OnDestroy} from '@angular/core';
import {TranslatePipe} from "@ngx-translate/core";
import {UserActionsComponent} from '../../components/user-actions/user-actions.component';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {TabLink} from '../../../../shared/models/tab-link';
import {ENTITY_REGISTRY} from '../../../../../shared/consts/entity-registry';
import {MatTabLink, MatTabNav, MatTabNavPanel} from '@angular/material/tabs';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {UserStore} from '../../services/user.store';

@Component({
  selector: 'app-user-page',
  templateUrl: './user-page.component.html',
  imports: [
    TranslatePipe,
    UserActionsComponent,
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
export class UserPageComponent implements OnDestroy {
  protected readonly store = inject(UserStore);

  protected readonly ENTITY_REGISTRY = ENTITY_REGISTRY;

  protected readonly links: TabLink[] = [
    { path: 'details', label: `ADMIN.${ENTITY_REGISTRY.user.name}.details` },
  ];

  ngOnDestroy(): void {
    this.store.selected.set(null);
  }
}
