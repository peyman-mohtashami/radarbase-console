import {Component, inject, OnInit, signal} from '@angular/core';
import { HttpErrorResponse } from "@angular/common/http";

import { HealthService } from '../../services/health.service';
import {TranslatePipe} from "@ngx-translate/core";
import {LoaderComponent} from "../../../../../../shared/components/loader/loader.component";
import {KeyValuePipe} from "@angular/common";
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle
} from "@angular/material/expansion";
import {MatButton} from "@angular/material/button";
import {TagComponent} from '../../../../../../shared/components/tag/tag.component';
import {DetailElementComponent} from '../../../../../shared/components/detail-element/detail-element.component';
import {FileSizePipe} from '../../../../../../shared/pipes/file-size.pipe';
import {MatIcon} from '@angular/material/icon';
import {HealthDto} from '../../models/health.model';
import {DialogMode} from '../../../../../shared/models/dialog.model';
import {APP_ROLES} from '../../../../../../core/auth/models/auth.model';

@Component({
  selector: 'app-health-check',
  templateUrl: './health.component.html',
  imports: [
    TranslatePipe,
    MatButton,
    LoaderComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelTitle,
    TagComponent,
    DetailElementComponent,
    KeyValuePipe,
    FileSizePipe,
    MatExpansionPanelHeader,
    MatIcon,
  ]
})
export class HealthCheckComponent implements OnInit {

  private healthService = inject(HealthService);

  loading = signal(false);
  health = signal<HealthDto | undefined>(undefined);

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.healthService.checkHealth().subscribe({
        next: health => {
          this.health.set(health)
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 503) {
            this.health.set(error.error);
          }
        }
      });
  }

  protected readonly DialogMode = DialogMode;
  protected readonly ROLES = APP_ROLES;
}
