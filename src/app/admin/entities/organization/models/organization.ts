import {RadarProject} from '../../project/models/project';
import {OrganizationDto} from './organization.dto';

export interface AppOrganization {
  id: string;
  name: string;
  description?: string;
  location?: string;
  projects?: RadarProject[];
  search: string;
}

export function toAppOrganization(dto: OrganizationDto): AppOrganization {
  return {
    id: `${dto.id}`,
    name: dto.name,
    description: dto.description ?? undefined,
    location: dto.location ?? undefined,
    search: `${dto.name} ${dto.description} ${dto.location}`,
    projects: dto.projects,
  };
}
