import {HttpClient, HttpContext} from '@angular/common/http';
import {computed, inject, Injectable} from '@angular/core';
import {rxResource} from '@angular/core/rxjs-interop';
import {forkJoin, Observable, of} from 'rxjs';
import {catchError, map, shareReplay} from 'rxjs/operators';
import {SKIP_AUTH} from '../../../../core/auth/interceptors/auth.interceptor';
import {SKIP_ERROR} from '../../../../core/auth/interceptors/server-error.interceptor';
import {SourceTypeDto} from '../../source-type/models/source-type';
import {ProjectStore} from '../../project/services/project.store';
import {environment} from '../../../../../environments/environment';

/** Top-level Avro field of a topic value schema. */
export interface TopicField {
  name: string;
  type: string;
  doc?: string;
}

interface AvroField {
  name: string;
  type: unknown;
  doc?: string;
}

interface SchemaRegistryVersion {
  subject: string;
  version: number;
  id: number;
  schema: string;
}

const PRIMITIVE_TYPES = new Set(['boolean', 'int', 'long', 'float', 'double', 'string']);

/**
 * Returns the primitive type name of an Avro field type, or null if the type is complex
 * (record, array, map, enum, fixed) or a union containing anything other than one primitive and null.
 */
function primitiveTypeOf(type: unknown): string | null {
  if (typeof type === 'string') {
    return PRIMITIVE_TYPES.has(type) ? type : null;
  }
  if (Array.isArray(type)) {
    const nonNull = type.filter(t => t !== 'null');
    return nonNull.length === 1 ? primitiveTypeOf(nonNull[0]) : null;
  }
  return null;
}

/** Collects the distinct Kafka topics produced by the given source types. */
export function getTopicsFromSourceTypes(sourceTypes: SourceTypeDto[] = []): string[] {
  const topics = sourceTypes
    .flatMap(st => st.sourceData ?? [])
    .map(sd => sd.topic?.trim())
    .filter((topic): topic is string => !!topic);
  return [...new Set(topics)].sort();
}

@Injectable({providedIn: 'root'})
export class TopicService {
  private http = inject(HttpClient);

  /** Schema Registry is served next to the console in RADAR-base deployments (and proxied in dev). */
  private readonly schemaRegistryUrl = '/schema';

  private fieldsCache = new Map<string, Observable<TopicField[] | null>>();
  private sourceTypeCache = new Map<string, Observable<SourceTypeDto | null>>();

  /**
   * Returns the topics produced by the given (project) source types.
   * Source types embedded in a project come without their source data, so each one is fetched
   * in full from ManagementPortal. Source types that fail to load are skipped.
   */
  getTopics(sourceTypes: SourceTypeDto[]): Observable<string[]> {
    if (sourceTypes.length === 0) return of([]);
    return forkJoin(sourceTypes.map(st => this.getFullSourceType(st))).pipe(
      map(full => getTopicsFromSourceTypes(full.filter((st): st is SourceTypeDto => !!st))),
    );
  }

  private getFullSourceType({producer, model, catalogVersion}: SourceTypeDto): Observable<SourceTypeDto | null> {
    const key = [producer, model, catalogVersion].map(encodeURIComponent).join('/');
    let sourceType$ = this.sourceTypeCache.get(key);
    if (!sourceType$) {
      sourceType$ = this.http.get<SourceTypeDto>(`${environment.apiUrl}api/source-types/${key}`).pipe(
        catchError(() => {
          this.sourceTypeCache.delete(key);
          return of(null);
        }),
        shareReplay(1),
      );
      this.sourceTypeCache.set(key, sourceType$);
    }
    return sourceType$;
  }

  /**
   * Fetches the latest value schema of a topic from the Schema Registry and returns its top-level
   * primitive fields. Emits null when the topic has no registered schema or the registry is unreachable.
   */
  getTopicFields(topic: string): Observable<TopicField[] | null> {
    let fields$ = this.fieldsCache.get(topic);
    if (!fields$) {
      const url = `${this.schemaRegistryUrl}/subjects/${encodeURIComponent(`${topic}-value`)}/versions/latest`;
      fields$ = this.http.get<SchemaRegistryVersion>(url, {
        // The Schema Registry is unauthenticated: don't leak the MP token, and a missing schema is not an app error.
        context: new HttpContext().set(SKIP_AUTH, true).set(SKIP_ERROR, true),
      }).pipe(
        map(res => this.toTopicFields(res.schema)),
        catchError(() => {
          this.fieldsCache.delete(topic);
          return of(null);
        }),
        shareReplay(1),
      );
      this.fieldsCache.set(topic, fields$);
    }
    return fields$;
  }

  private toTopicFields(schema: string): TopicField[] {
    const parsed = JSON.parse(schema) as { fields?: AvroField[] };
    return (parsed.fields ?? []).flatMap(field => {
      const type = primitiveTypeOf(field.type);
      return type ? [{name: field.name, type, doc: field.doc}] : [];
    });
  }
}

/**
 * Topic/field options for a "topic" variable, scoped to the selected project.
 * `topic` and `field` are the currently selected values; they are kept in the option lists even when
 * they are no longer offered, so existing variables still display their value.
 * Must be called in an injection context.
 */
export function injectTopicOptions(topic: () => string, field: () => string) {
  const project = inject(ProjectStore).selected;
  const topicService = inject(TopicService);

  const topicsResource = rxResource({
    params: () => project()?.sourceTypes,
    stream: ({params}) => topicService.getTopics(params),
  });

  const topics = computed(() => {
    const list = topicsResource.value() ?? [];
    const current = topic();
    return current && !list.includes(current) ? [...list, current].sort() : list;
  });

  const fieldsResource = rxResource({
    params: () => topic() || undefined,
    stream: ({params}) => topicService.getTopicFields(params),
  });

  const fields = computed<TopicField[]>(() => {
    const list = (fieldsResource.isLoading() ? null : fieldsResource.value()) ?? [];
    const current = field();
    return current && !list.some(f => f.name === current) ? [...list, {name: current, type: ''}] : list;
  });

  return {
    hasProject: computed(() => !!project()),
    topics,
    topicsLoading: topicsResource.isLoading,
    fields,
    fieldsLoading: fieldsResource.isLoading,
    /** True when the selected topic has no value schema in the Schema Registry. */
    noSchema: computed(() => !!topic() && !fieldsResource.isLoading() && fieldsResource.value() === null),
    /** True when the selected topic has a schema but none of its top-level fields is primitive. */
    noFields: computed(() => !fieldsResource.isLoading() && fieldsResource.value()?.length === 0),
  };
}
