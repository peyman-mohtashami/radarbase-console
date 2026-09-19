import {Component, inject, OnDestroy} from '@angular/core';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';

import {MatTabLink, MatTabNav, MatTabNavPanel} from "@angular/material/tabs";
import {PermissionDirective} from "../../../../../core/auth/directives/show-if-has-role.directive";
import {MatButton} from '@angular/material/button';
import {TranslatePipe} from '@ngx-translate/core';
import {TabLink} from "../../../../shared/models/tab-link";
import {SubjectActionsComponent} from '../../components/subject-actions/subject-actions.component';
import {MatIcon} from '@angular/material/icon';
import {ENTITY_REGISTRY} from '../../../../../shared/consts/entity-registry';
import {SubjectStore} from '../../services/subject.store';
import {ProjectStore} from '../../../project/services/project.store';
import {OrganizationStore} from '../../../organization/services/organization.store';

@Component({
  selector: 'app-subject-page',
  templateUrl: './subject-page.component.html',
  imports: [
    MatTabNav,
    MatTabLink,
    RouterLink,
    MatTabNavPanel,
    RouterOutlet,
    PermissionDirective,
    MatButton,
    TranslatePipe,
    SubjectActionsComponent,
    RouterLinkActive,
    MatIcon,
  ]
})
export class SubjectPageComponent implements OnDestroy {
  protected readonly store = inject(SubjectStore);
  protected readonly projectStore = inject(ProjectStore);
  protected readonly organizationStore = inject(OrganizationStore);

  protected readonly ENTITY_REGISTRY = ENTITY_REGISTRY;

  protected readonly links: TabLink[] = [
    ...[
      { path: 'download', label: `ADMIN.${ENTITY_REGISTRY.dataDownload.name}.title.plural` },
      { path: 'data', label: `ADMIN.${ENTITY_REGISTRY.dataVisualization.name}.title.plural` },
      { path: 'compliance', label: `ADMIN.${ENTITY_REGISTRY.dataCompliance.name}.title.plural` },
      { path: 'app-config', label: `ADMIN.${ENTITY_REGISTRY.appConfig.name}.title.plural` },
    ],
    ...this.questionnaireTab(),
    ...[
      { path: 'details', label: `ADMIN.${ENTITY_REGISTRY.subject.name}.details` },
    ],
  ];

  private questionnaireTab(): TabLink[] {
    return this.store.selected()!.project?.sourceTypes?.find(s => s.producer === 'RADAR' && s.model === 'aRMT-App') ?
        [
          { path: 'questionnaires', label: `ADMIN.${ENTITY_REGISTRY.questionnaire.name}.title.plural` }
        ] : [];
  }

  ngOnDestroy(): void {
    this.store.selected.set(null);
  }
}
