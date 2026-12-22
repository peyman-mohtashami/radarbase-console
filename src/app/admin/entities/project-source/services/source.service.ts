import {computed, inject, Injectable} from '@angular/core';
import {AppSource, CreateSourceDto, SourceDto, UpdateSourceDto} from "../models/source";
import {Params} from '@angular/router';
import {environment} from '../../../../../environments/environment';
import {HttpClient} from '@angular/common/http';
import {ProjectStore} from '../../project/services/project.store';

@Injectable({ providedIn: 'root' })
export class SourceService {
  private http = inject(HttpClient);
  private projectStore = inject(ProjectStore);
  private apiUrl = `${environment.apiUrl}api/sources`;

  // The global GET /api/sources requires a global SUBJECT.READ permission (sys admin only);
  // the project-scoped endpoint only needs SOURCE.READ on the project.
  private projectSourcesUrl = computed(() => {
    const project = this.projectStore.selected()!;
    return `${environment.apiUrl}api/projects/${project.projectName}/sources`;
  });

  getWithQuery(queryParams: Params) {
    return this.http.get<SourceDto[]>(this.projectSourcesUrl(), {
      params: queryParams,
      observe: 'response',
    });
  }

  getByKey(key: string) {
    return this.http.get<SourceDto>(`${this.apiUrl}/${key}`);
  }

  add(entity: CreateSourceDto) {
    return this.http.post<SourceDto>(this.apiUrl, entity);
  }

  update(entity: UpdateSourceDto) {
    return this.http.put<SourceDto>(this.apiUrl, entity);
  }

  delete(entity: AppSource) {
    return this.http.delete<SourceDto>(`${this.apiUrl}/${entity.id}`);
  }
}
