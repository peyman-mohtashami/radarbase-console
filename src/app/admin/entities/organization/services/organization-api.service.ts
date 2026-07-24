import {inject, Injectable} from '@angular/core';
import {AppOrganization, toAppOrganization} from "../models/organization";
import {Observable, of} from 'rxjs';
import {map, tap} from 'rxjs/operators';
import {OrganizationConfigService} from './organization-config.service';
import {ActivatedRoute, ActivatedRouteSnapshot, Router} from '@angular/router';
import {HttpClient} from '@angular/common/http';
import {OrganizationCreateDto, OrganizationDto, OrganizationUpdateDto} from '../models/organization.dto';
import {environment} from '../../../../../environments/environment';

@Injectable({providedIn: 'root'})
export class OrganizationApiService {
  private http = inject(HttpClient);
  private configService = inject(OrganizationConfigService);

  getAll(): Observable<AppOrganization[]> {
    return this.http.get<OrganizationDto[]>(`${environment.apiUrl}api/organizations`).pipe(
      map(entities => entities.map(entity => toAppOrganization(entity))),
    );
  }

  getByKey(id: string): Observable<AppOrganization> {
    return this.http.get<OrganizationDto>(`${environment.apiUrl}api/organizations/${encodeURIComponent(id)}`)
      .pipe(
        map(entity => toAppOrganization(entity)),
      );
  }

  add(entity: OrganizationCreateDto): Observable<OrganizationDto> {
    return this.http.post<OrganizationDto>(`${environment.apiUrl}api/organizations`, entity);
  }

  update(entity: OrganizationUpdateDto): Observable<OrganizationDto> {
    return this.http.put<OrganizationDto>(`${environment.apiUrl}api/organizations`, entity);
  }

  delete(entity: AppOrganization): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}api/organizations/${entity.name}`);
  }
}


export function findRouteData(
  route: ActivatedRoute,
  key: string
): any {
  console.log('Class: findRouteData, Function: findRouteData, Line 51 ' , );
  let current: ActivatedRoute | null = route;

  while (current) {
    console.log('Class: findRouteData, Function: findRouteData, Line 55 current' , current);
    if (key in current.snapshot.data) {
      return current.snapshot.data[key];
    }
    current = current.parent;
    console.log('Class: findRouteData, Function: findRouteData, Line 60 current' , current);
  }

  return null;
}


// Works from a root-provided service — walks DOWN the whole tree.
export function findRouteDataFromRoot(router: Router, key: string): any {
  const stack: ActivatedRouteSnapshot[] = [router.routerState.snapshot.root];
  while (stack.length) {
    const node = stack.pop()!;
    if (key in node.data) return node.data[key];
    stack.push(...node.children);
  }
  return null;
}
