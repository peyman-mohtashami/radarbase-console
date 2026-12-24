/** Reserved variables the app resolves from the participant's own data. Values match the app. */
export const RESERVED_VARIABLES = [
  {value: 'enrolmentDate', label: 'Enrolment Date'},
  {value: 'externalId', label: 'External ID'},
  {value: 'projectId', label: 'Project ID'},
  {value: 'group', label: 'Group'},
  {value: 'login', label: 'Login'},
  {value: 'personName', label: 'Person Name'},
  {value: 'dateOfBirth', label: 'Date of Birth'},
  {value: 'timezone', label: 'Timezone'},
  {value: 'language', label: 'Language'},
  {value: 'appVersion', label: 'App Version'},
  {value: 'attribute', label: 'Attribute'},
] as const;

/** The reserved variable that reads a subject attribute; it needs an `attribute_key`. */
export const ATTRIBUTE_RESERVED_VAR = 'attribute';

/** Maps reserved variable names from older questionnaires to the current ones. */
export function normalizeReservedVar(reservedVar: string | undefined): string {
  return reservedVar === 'subjectId' ? 'externalId' : reservedVar ?? '';
}
