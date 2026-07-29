import {inject, Injectable, signal} from '@angular/core';
import { Observable, of } from "rxjs";

import {map, tap} from "rxjs/operators";
import {AppConfig, ConfigDto, ConfigBundleDto} from "../models/config";
import {Params} from '@angular/router';
import {BaseEntityService} from '../../../../base-entities/services/base-entity.service';
import {RadarbaseAppConfigService} from '../../../../../core/configuration/services/radarbase-app-config.service';
import {OrganizationService} from '../../../organization/services/organization.service';
import {ConfigService} from './config.service';
import {AppOrganization} from '../../../organization/models/organization';

@Injectable({ providedIn: 'root' })
export class ConfigStore {
  private api = inject(ConfigService);
  private radarbaseAppConfigService = inject(RadarbaseAppConfigService);

  readonly items = signal<AppConfig[]>([]);
  readonly selected = signal<AppConfig | null>(null);
  readonly total = signal<number>(0);
  readonly loading = signal(false);
  readonly error = signal<Error | null>(null);

  updatedList: AppConfig[] = [];

  toAppModel(entity: ConfigDto): AppConfig {
    return {
      ...entity,
      id: entity.name,
      name: entity.name,
      search: entity.name
    };
  }

  getWithQuery(queryParams?: Params, clientId?: string, projectId?: string, subjectId?: string): Observable<AppConfig[]> {
    if (!clientId) throw new Error('Client id is required');
    const {
      pageIndex = 0,
      pageSize = 10,
      sortField = 'id',
      sortOrder = 'desc',
      ...filter
    } = queryParams ?? {};

    const process = (entities: AppConfig[]) => {
      const filteredEntities = this.getFilteredEntities(entities, filter);
      const sortedEntities = this.applySorting(filteredEntities, {sortField, sortOrder});
      return this.applyPagination(sortedEntities, {pageSize, pageIndex});
    };

    if (this.CACHE_ENABLED && this.cacheLoaded) {
      this.total.set(this.cache.length);
      return of(queryParams ? process(this.updatedList) : this.updatedList);
    }

    return this.radarbaseAppConfigService.getRadarConfigBundle(clientId, projectId, subjectId).pipe(
      map(configBundle =>
        getConfigsFromConfigBundle(configBundle).map((config) => this.toAppModel(config)),
      ),
      tap((entities) => {
        this.cache = [...entities];
        this.updatedList = [...entities];
        this.cacheLoaded = true;
        this.total.set(entities.length);
      }),
      map((entities) => queryParams ? process(entities) : entities)
    );
  }

  async getByKey(key: number | string): Promise<boolean> {
    const entity = this.updatedList.find(item => item.name === key);
    if (!entity) return false;
    this.selected.set(entity);
    return true;
  }

  async add(entity: AppConfig): Promise<void> {
    this.total.set(this.total() + 1);
    this.updatedList.push(entity);
  }

  async update(update: AppConfig): Promise<void> {
    this.updatedList = this.updatedList.map((e) => (e.id === update.id ? update : e));
  }

  async delete(entity: AppConfig): Promise<void> {
    this.updatedList = this.updatedList.filter((e) => e.id !== entity.id);
  }

  publish(configs: AppConfig[], clientId: string, projectId?: string, subjectId?: string): Observable<AppConfig[]>{
    return this.radarbaseAppConfigService.postConfig(configs, clientId, projectId, subjectId).pipe(
      map((configBundle) => getConfigsFromConfigBundle(configBundle)),
      map((configs) => configs.map((config) => this.toAppModel(config))),
    )
  }
}

export function getConfigsFromConfigBundle(configBundle: ConfigBundleDto): ConfigDto[] {
  const mergedDefaultsWithConfigs = configBundle.defaults?.map((defaultConfig) => {
    let _config: ConfigDto = {
      name: defaultConfig.name,
      default: defaultConfig.value,
      value: defaultConfig.value,
      scope: defaultConfig.scope,
    };
    configBundle.config.forEach((config, index, arr) => {
      if (defaultConfig.name === config.name) {
        _config = {
          name: defaultConfig.name,
          default: defaultConfig.value,
          value: config.value,
          scope: defaultConfig.scope,
        };
        arr.splice(index, 1);
      }
    });
    return _config;
  });

  let _configs = [...configBundle.config];
  if (mergedDefaultsWithConfigs) {
    _configs = [..._configs, ...mergedDefaultsWithConfigs];
  }
  return _configs;
}
