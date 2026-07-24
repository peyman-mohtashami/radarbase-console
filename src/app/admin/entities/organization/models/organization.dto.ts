import {RadarProject} from '../../project/models/project';
import {AppOrganization} from './organization';

export interface OrganizationDto {
  id: number;
  name: string;
  description: string | null;
  location: string | null;
  projects?: RadarProject[];
}

export interface OrganizationCreateDto {
  name: string;
  description?: string;
  location?: string;
}

export type OrganizationUpdateDto = Partial<OrganizationDto>;


export function toOrganizationDto(organization: AppOrganization): OrganizationDto {
  return {
    id: Number(organization.id),
    name: organization.name,
    description: organization.description ?? null,
    location: organization.location ?? null,
    projects: organization.projects,
  };
}
