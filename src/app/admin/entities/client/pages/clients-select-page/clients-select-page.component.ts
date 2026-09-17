import {Component, effect, inject, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterOutlet} from '@angular/router';
import {MatFormField} from "@angular/material/input";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";
import {TranslatePipe} from "@ngx-translate/core";
import {ENTITY_REGISTRY} from "../../../../../shared/consts/entity-registry";
import {ClientStore} from '../../services/client.store';
import {form, FormField} from '@angular/forms/signals';

@Component({
  selector: 'app-clients-select',
  templateUrl: './clients-select-page.component.html',
  imports: [
    MatFormField,
    MatSelect,
    MatOption,
    RouterOutlet,
    TranslatePipe,
    FormField,
  ]
})
export class ClientsSelectPageComponent {
  protected readonly ENTITY_REGISTRY = ENTITY_REGISTRY;

  protected store = inject(ClientStore);
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);

  protected model = signal<string>(this.activatedRoute.firstChild?.snapshot.params['clientId']);
  protected form = form(this.model);

  scope = this.activatedRoute.snapshot.data['scope'];

  constructor() {
    effect(() => {
      const client = this.store.allItems().find(c => c.clientId === this.model());
      if (client) {
        this.store.selected.set(client);
      } else {
        this.store.selected.set(null);
      }
      if (this.model()) {
        this.router.navigate([this.model()], {relativeTo: this.activatedRoute} ).then();
      }
    })
  }
}
