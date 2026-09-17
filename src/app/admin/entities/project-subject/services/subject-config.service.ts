import {computed, inject, Injectable, resource} from '@angular/core';
import {FilterItem, TableElement} from '../../../shared/models/table.model';
import {FormFieldType} from '../../../shared/models/dialog.model';
import {ENTITY_REGISTRY} from "../../../../shared/consts/entity-registry";
import {BaseConfigService} from '../../../shared/services/base-config.service';
import {firstValueFrom} from 'rxjs';
import {CustomConfiguration} from '../../../../core/configuration/models/configuration.model';
import {ProjectStore} from '../../project/services/project.store';
import {RadarbaseAppConfigService} from '../../../../core/configuration/services/radarbase-app-config.service';

export const TableElements: TableElement[] = [
  {name: 'checkbox', width: 'w-12', tableClass: "block", extensionClass: "hidden", editable: true},
  { name: 'id', width: 'w-16', tableClass: "hidden sm:block", extensionClass: "block sm:hidden", sortable: true, editable: false},
  { name: 'login', width: 'w-92', tableClass: "block", extensionClass: "hidden", sortable: true, editable: false, showInSummary: true},
  // { name: 'login', tableClass: "block", extensionClass: "hidden", sortable: true, showInDelete: true},
  { name: 'externalId', width: 'w-56', tableClass: "hidden 2xl:block", extensionClass: "block lg:hidden", sortable: true, editable: false, showInSummary: true},
  // { name: 'externalId', width: 'w-40', tableClass: "hidden", extensionClass: "block md:hidden", sortable: true, showInDelete: true},
  { name: 'externalLink', tableClass: "hidden", extensionClass: "block", editable: true, showInSummary: true },
  { name: 'personName', tableClass: "hidden", extensionClass: "hidden", editable: true, showInSummary: true},
  { name: 'dateOfBirth', width: 'w-36', tableClass: "hidden", extensionClass: "block xl:hidden", sortable: true, editable: true, showInSummary: true},
  // { name: 'dateOfBirth', width: 'w-36', tableClass: "hidden xl:block", extensionClass: "block xl:hidden", sortable: true},
  { name: 'status', tableClass: "hidden", extensionClass: "block", editable: true},
  { name: 'group', width: 'w-40', tableClass: "hidden lg:block", extensionClass: "block lg:hidden", sortable: true, editable: true, showInSummary: true},
  // { name: 'sources', width: 'w-56', tableClass: "hidden 2xl:block", extensionClass: "block 2xl:hidden", sortable: true},
  { name: 'sources', tableClass: "hidden block xl:block", extensionClass: "block 2xl:hidden", sortable: true, editable: true},
  // { name: 'sources', width: "w-80", tableClass: "block", extensionClass: "block 2xl:hidden", sortable: true},
  { name: 'attributes', tableClass: "hidden", extensionClass: "block", showInDelete: true, editable: false},
  { name: 'enrollmentDate', tableClass: "hidden", extensionClass: "block", editable: true, showInSummary: true },
  { name: 'createdBy', tableClass: "hidden", extensionClass: "block", editable: true},
  { name: 'createdDate', tableClass: "hidden", extensionClass: "block", editable: true },
  { name: 'lastModifiedBy', tableClass: "hidden", extensionClass: "block", editable: true },
  { name: 'lastModifiedDate', tableClass: "hidden", extensionClass: "block", editable: true},
  {name: "actions", width: "w-20", tableClass: "flex flex-wrap", extensionClass: "hidden"},
];

export const filters: FilterItem[] = [
  {
    name: 'login',
    label: 'ADMIN.subject.login',
    placeHolder: '',
    type: FormFieldType.INPUT,
  },
  {
    name: 'externalId',
    label: 'ADMIN.subject.externalId',
    placeHolder: '',
    type: FormFieldType.INPUT,
  },
  {
    name: 'personName',
    label: 'ADMIN.subject.personName',
    type: FormFieldType.INPUT,
  },
  {
    name: 'dateOfBirth.is',
    advanced: true,
    label: 'ADMIN.subject.dateOfBirth',
    type: FormFieldType.DATEPICKER,
  },
  // {
  //   name: 'groupId',
  //   advanced: true,
  //   label: 'ADMIN.subject.group.tableLabel',
  //   type: FormFieldType.SELECT,
  //   options: this.groups?.map((g) => ({ value: g.id, label: g.name })) || [],
  // },
  {
    name: '',
    advanced: true,
    names: ['enrollmentDate.from', 'enrollmentDate.to'],
    label: 'ADMIN.subject.enrollmentDate',
    type: FormFieldType.RANGE_PICKER,
  },
]


@Injectable({providedIn: 'root'})
export class SubjectConfigService extends BaseConfigService {
  projectStore = inject(ProjectStore);
  radarbaseAppConfigService = inject(RadarbaseAppConfigService);

  override tableElements = TableElements;
  override filters = filters;
  override entityMetadata = ENTITY_REGISTRY.subject;

  customEntitiesConfig = resource({
    params: () => {
      const project = this.projectStore.selected() ?? undefined;
      return project ? { projectName: project.projectName } : undefined;
    },

    loader: async ({ params }) => {
      const customEntitiesConfig = this.configurationService.customConfiguration()?.entities;
      const configBundleDto = await firstValueFrom(this.radarbaseAppConfigService.getRadarConfigBundle('ManagementPortalapp', params.projectName));
      const configDto = this.radarbaseAppConfigService.getConfig(configBundleDto,'configs');

      return (!configDto ? customEntitiesConfig : JSON.parse(configDto.value)) as CustomConfiguration;
    },
  });

  protected override config = computed(() => {
    return (this.customEntitiesConfig.value() as Record<string, any>)?.[this.entityMetadata?.name];
  });
}
