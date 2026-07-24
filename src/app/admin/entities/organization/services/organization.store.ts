import {inject, Injectable, signal} from '@angular/core';
import {OrganizationConfigService} from './organization-config.service';
import {AppOrganization} from '../models/organization';
import {OrganizationApiService} from './organization-api.service';
import {OrganizationCreateDto, OrganizationUpdateDto} from '../models/organization.dto';
import {firstValueFrom} from 'rxjs';
import {PageEvent} from '@angular/material/paginator';
import {MatSort, Sort} from '@angular/material/sort';

@Injectable({providedIn: 'root'})
export class OrganizationStore {
  configService = inject(OrganizationConfigService);
  private api = inject(OrganizationApiService);

  readonly items = signal<AppOrganization[]>([]);
  readonly selected = signal<AppOrganization | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly page = signal<PageEvent | null>(null);

  readonly total = signal(0);
  // readonly filter
  readonly sort = signal<Sort | null>(null);

  async add(organization: OrganizationCreateDto) {
    this.loading.set(true);
    try {
      await firstValueFrom(this.api.add(organization));
      await this.getAll();
    } catch (err) {
      // show notification
    } finally {
      this.loading.set(false);
    }
  }
  async update(organization: OrganizationUpdateDto) {
    this.loading.set(true);
    try {
      await firstValueFrom(this.api.update(organization));
      await this.getAll();
    } catch (err) {
      // show notification
    } finally {
      this.loading.set(false);
    }
  }

  async delete(id: string) {
    this.loading.set(true);
    try {
      await firstValueFrom(this.api.delete(id));
      await this.getAll();
    } catch (err) {
      // show notification
    } finally {
      this.loading.set(false);
    }
  }

  async getAll() {
    this.loading.set(true);

    try {
      const items = await firstValueFrom(this.api.getAll());
      this.items.set(items);
    } catch (err) {
      // show notification
    } finally {
      this.loading.set(false);
    }
  }
}
