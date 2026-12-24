import {AppQuestion, QuestionType} from '../../../../../../models/questionnaire';

/**
 * How a topic or questionnaire variable is reduced to one value. The names follow the data dashboard
 * backend: `min`, `max` and `avg` have endpoints, `count` is `/observations/count`, `sum` is computed from
 * `/values`, and `first`/`last` come from `/observations`.
 */
export const VARIABLE_METHODS = [
  {value: 'last', label: 'Last'},
  {value: 'first', label: 'First'},
  {value: 'count', label: 'Count'},
  {value: 'avg', label: 'Average'},
  {value: 'sum', label: 'Sum'},
  {value: 'min', label: 'Minimum'},
  {value: 'max', label: 'Maximum'},
] as const;

/** Methods that only read numeric values; the backend silently skips text answers. */
const NUMERIC_METHODS: readonly string[] = ['avg', 'sum', 'min', 'max'];

export function isNumericMethod(method: string | undefined): boolean {
  return !!method && NUMERIC_METHODS.includes(method);
}

/** Maps method names from older questionnaires to the current ones. */
export function normalizeMethod(method: string | undefined): string {
  return method === 'average' ? 'avg' : method ?? '';
}

/** Question types whose answers are never uploaded, so they can't be a variable source. */
const NO_ANSWER_TYPES: readonly string[] = [QuestionType.DESCRIPTIVE, QuestionType.INFO];

const ALWAYS_NUMERIC_TYPES: readonly string[] = [
  QuestionType.NUMBER, QuestionType.SLIDER, QuestionType.RANGE, QuestionType.RATING,
];

/** Single-choice questions answer with the choice code, so they are numeric when every code is a number. */
const SINGLE_CHOICE_TYPES: readonly string[] = [QuestionType.RADIO, QuestionType.DROPDOWN, QuestionType.YESNO];

const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

export function hasAnswer(question: AppQuestion): boolean {
  return !NO_ANSWER_TYPES.includes(question.field_type);
}

/** Whether the question's answers reach the dashboard as numbers (multi-select answers are comma-joined text). */
export function isNumericQuestion(question: AppQuestion): boolean {
  if (ALWAYS_NUMERIC_TYPES.includes(question.field_type)) return true;
  if (!SINGLE_CHOICE_TYPES.includes(question.field_type)) return false;
  const codes = question.select_choices_or_calculations?.map(choice => choice.code) ?? [];
  return codes.length > 0 && codes.every(code => NUMBER_PATTERN.test(code));
}
