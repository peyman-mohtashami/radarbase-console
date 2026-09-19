import {Component, inject, input} from '@angular/core';

import { AppClient } from "../../models/client";
import {ClientTagsComponent} from "../client-resource-ids/client-tags.component";
import {MatIcon} from "@angular/material/icon";
import {EntityDetailsComponent} from "../../../../shared/components/entity-details/entity-details.component";
import {ClientConfigService} from "../../services/client-config.service";
import {DurationPipe} from '../../../../../shared/pipes/duration.pipe';
import {DetailType} from '../../../../shared/models/table.model';

@Component({
  selector: 'app-client-details',
  templateUrl: './client-details.component.html',
  imports: [
    MatIcon,
    ClientTagsComponent,
    EntityDetailsComponent,
    DurationPipe,
  ]
})
export class ClientDetailsComponent {
  protected readonly configService = inject(ClientConfigService);

  readonly entity = input.required<AppClient | undefined>();
  readonly detailType = input<DetailType>();
}
