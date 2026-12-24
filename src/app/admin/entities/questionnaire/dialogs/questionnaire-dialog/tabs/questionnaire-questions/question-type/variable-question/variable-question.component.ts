import {Component, computed, effect, inject, input, output, signal, untracked} from '@angular/core';
import {
  AppQuestion,
  AppQuestionnaire, AppQuestionnaireLanguage,
} from '../../../../../../models/questionnaire';
import {TranslatePipe} from '@ngx-translate/core';
import {MatError, MatFormField, MatHint, MatInput, MatSuffix} from '@angular/material/input';
import {MatIcon} from '@angular/material/icon';
import {MatOption, MatSelect} from '@angular/material/select';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {
  identifierField,
  requiredField,
  validateDuplicate,
} from '../../../../../../../../../shared/utils/signal-form-validators';
import {disabled, form, FormField, validate} from '@angular/forms/signals';
import {QuestionnaireStore} from '../../../../../../services/questionnaire.store';
import {MatTooltip} from '@angular/material/tooltip';
import {QuestionsStore} from '../../services/questions.store';
import {PreviewStore} from '../../../questionnaire-preview/services/preview.store';
import {QUESTION_TYPES_OPTIONS} from '../../../../services/utils';
import {injectTopicOptions} from '../../../../../../services/topic.service';
import {
  fromDuration,
  isRelativeBound,
  RELATIVE_UNITS,
  RelativeBound,
  relativeBoundMs,
  TimeWindowMode,
  toDuration,
  toInstant,
  toLocalDateTime,
} from './time-window';
import {ATTRIBUTE_RESERVED_VAR, normalizeReservedVar, RESERVED_VARIABLES} from './reserved-variable';
import {hasAnswer, isNumericMethod, isNumericQuestion, normalizeMethod, VARIABLE_METHODS} from './variable-method';
import {
  SelectFormFieldComponent
} from '../../../../../../../../../shared/components/app-form-fields/select-form-field/select-form-field.component';
import {
  InputFormFieldComponent
} from '../../../../../../../../../shared/components/app-form-fields/input-form-field/input-form-field.component';

export interface QuestionnaireVariableQuestionForm extends Record<string, unknown> {
  id: string;
  field_name: string;
  field_type: string;
  variable: {
    type: string;
    reserved_var: string;
    attribute_key: string;
    topic: string;
    topic_var: string;
    questionnaireId: string;
    questionnaire_question: string;
    start: string;
    end: string;
    method: string;
  };
  isActive: boolean;
}

@Component({
  selector: 'app-variable-question',
  imports: [
    TranslatePipe,
    MatFormField,
    MatError,
    MatHint,
    MatInput,
    MatSuffix,
    MatIcon,
    MatSelect,
    MatOption,
    MatSlideToggle,
    FormField,
    MatTooltip,
    SelectFormFieldComponent,
    InputFormFieldComponent,
  ],
  templateUrl: './variable-question.component.html'
})
export class VariableQuestionComponent {
  protected readonly QUESTION_TYPE_OPTIONS = QUESTION_TYPES_OPTIONS;

  protected store = inject(QuestionnaireStore);
  protected questionsStore = inject(QuestionsStore);

  matrixIndex = input<number>();
  questionnaire = input.required<AppQuestionnaire>();
  language = input.required<AppQuestionnaireLanguage>();
  answer = input.required<{ value: string}>();

  valueChange = output<AppQuestion>();

  _questionnaire = this.store.selected()!;
  _lang = this._questionnaire.defaultLanguage.code;

  _question = this.questionsStore.question()!;
  _index = this.questionsStore.index()!;
  _questions = this.store.selected()!.questions;

  previewState = inject(PreviewStore);

  protected model = signal<QuestionnaireVariableQuestionForm>({ //this.dialogData.restoredModel ??{
    ...this._question,
    id: this._question.id ?? crypto.randomUUID(),
    field_name: this._question.field_name ?? '',
    field_type: this._question.field_type ?? '',
    variable: {
      type: this._question.variable?.type ?? '',
      reserved_var: normalizeReservedVar(this._question.variable?.reserved_var),
      attribute_key: this._question.variable?.attribute_key ?? '',
      topic: this._question.variable?.topic ?? '',
      topic_var: this._question.variable?.topic_var ?? '',
      questionnaireId: this._question.variable?.questionnaireId ?? '',
      questionnaire_question: this._question.variable?.questionnaire_question ?? '',
      start: toLocalDateTime(this._question.variable?.start ?? ''),
      end: toLocalDateTime(this._question.variable?.end ?? ''),
      method: normalizeMethod(this._question.variable?.method)
    },
    isActive: this._question.isActive ?? false,
  });

  protected form = form(this.model, (schema) => {
    requiredField(schema.field_name);
    identifierField(schema.field_name);
    validateDuplicate(schema.field_name, this._questions, this._question, 'field_name');

    requiredField(schema.field_type);
    disabled(schema.field_type);

    const variable = schema.variable;
    requiredField(variable.type);
    requiredField(variable.reserved_var, {when: ({valueOf}) => valueOf(variable.type) === 'reserved_variables'});
    requiredField(variable.attribute_key, {
      when: ({valueOf}) =>
        valueOf(variable.type) === 'reserved_variables' && valueOf(variable.reserved_var) === ATTRIBUTE_RESERVED_VAR,
    });
    requiredField(variable.topic, {when: ({valueOf}) => valueOf(variable.type) === 'topic'});
    requiredField(variable.topic_var, {when: ({valueOf}) => valueOf(variable.type) === 'topic'});
    requiredField(variable.questionnaireId, {when: ({valueOf}) => valueOf(variable.type) === 'questionnaire'});
    requiredField(variable.questionnaire_question, {when: ({valueOf}) => valueOf(variable.type) === 'questionnaire'});
    requiredField(variable.method, {when: ({valueOf}) => ['topic', 'questionnaire'].includes(valueOf(variable.type))});

    // min/max/avg/sum skip text answers on the backend, so they need a numeric question.
    validate(variable.questionnaire_question, ({value, valueOf}) => {
      if (valueOf(variable.type) !== 'questionnaire' || !isNumericMethod(valueOf(variable.method))) return null;
      const question = this.questionnaireQuestions()?.find(q => q.field_name === value());
      return !question || isNumericQuestion(question) ? null : NUMERIC_QUESTION_ERROR;
    });

    validate(schema.variable.end, ({value, valueOf}) => {
      const start = valueOf(schema.variable.start);
      const end = value();
      if (this.windowMode() !== 'absolute' || !start || !end) return null;
      return new Date(end).getTime() > new Date(start).getTime() ? null : END_AFTER_START_ERROR;
    });
  });

  /** Whether the start/end inputs are absolute date-times or durations before the answer time. */
  protected windowMode = signal<TimeWindowMode>(
    isRelativeBound(this.model().variable.start) || isRelativeBound(this.model().variable.end) ? 'relative' : 'absolute'
  );

  /** Editable parts of a relative window; written to variable.start/end as durations. */
  protected relativeModel = signal<{start: RelativeBound; end: RelativeBound}>({
    start: fromDuration(this.model().variable.start),
    end: fromDuration(this.model().variable.end),
  });

  protected relativeForm = form(this.relativeModel, (schema) => {
    validate(schema.start.amount, ({value}) => wholeNumberError(value()));
    validate(schema.end.amount, ({value, valueOf}) => {
      const error = wholeNumberError(value());
      if (error) return error;
      const startAgo = relativeBoundMs(valueOf(schema.start));
      const endAgo = relativeBoundMs(valueOf(schema.end));
      return startAgo !== null && endAgo !== null && endAgo >= startAgo ? END_AFTER_START_ERROR : null;
    });
  });

  /** The time window only applies to aggregated topic/questionnaire variables. */
  protected showTimeWindow = computed(() => {
    const {type, method} = this.model().variable;
    return (type === 'topic' || type === 'questionnaire') && !!method;
  });

  protected isValid = computed(() =>
    this.form().valid() &&
    (!this.showTimeWindow() || this.windowMode() !== 'relative' || this.relativeForm().valid())
  );

  protected readonly RELATIVE_UNITS = RELATIVE_UNITS;

  questionnaireQuestions = computed(() => {
    return this.store.allItems().find(quest => (quest.name === this.form.variable.questionnaireId()?.value()))?.questions;
  });

  /** Questions that can feed the selected method; the current selection stays listed so its error is visible. */
  protected questionOptions = computed(() => {
    const numericOnly = isNumericMethod(this.model().variable.method);
    const selected = this.model().variable.questionnaire_question;
    return (this.questionnaireQuestions() ?? []).filter(q =>
      q.field_name === selected || (hasAnswer(q) && (!numericOnly || isNumericQuestion(q)))
    );
  });

  protected numericOnly = computed(() => isNumericMethod(this.model().variable.method));

  protected VARIABLE_TYPES = [
    {value: 'reserved_variables', label: 'Reserved Variables'},
    {value: 'topic', label: 'Topic'},
    {value: 'questionnaire', label: 'Questionnaire'},
  ];

  protected readonly RESERVED_VARIABLES = RESERVED_VARIABLES;

  /** Whether the selected reserved variable reads a subject attribute, which needs its key. */
  protected isAttributeVar = computed(() => {
    const {type, reserved_var} = this.model().variable;
    return type === 'reserved_variables' && reserved_var === ATTRIBUTE_RESERVED_VAR;
  });

  protected METHODS = VARIABLE_METHODS;

  protected topicOptions = injectTopicOptions(
    () => this.model().variable.topic,
    () => this.model().variable.topic_var,
  );

  constructor() {
    // A field belongs to a topic: clear the selected field when the topic changes.
    let previousTopic = this.model().variable.topic;
    effect(() => {
      const topic = this.form.variable.topic().value();
      if (topic !== previousTopic) {
        previousTopic = topic;
        this.model.update(m => ({...m, variable: {...m.variable, topic_var: ''}}));
      }
    });

    // Keep variable.start/end in sync with the relative inputs.
    effect(() => {
      if (this.windowMode() !== 'relative') return;
      const {start, end} = this.relativeModel();
      this.setWindow(toDuration(start), toDuration(end));
    });

    // Without a method there is nothing to aggregate, so drop the window.
    effect(() => {
      if (!this.showTimeWindow()) this.setWindow('', '');
    });

    effect(() => {
      this.valueChange.emit(this.toAppQuestion(this.form().value()));
    });
  }

  protected setWindowMode(relative: boolean) {
    this.windowMode.set(relative ? 'relative' : 'absolute');
    this.relativeModel.set({start: fromDuration(''), end: fromDuration('')});
    this.setWindow('', '');
  }

  private setWindow(start: string, end: string) {
    const variable = untracked(this.model).variable;
    if (variable.start === start && variable.end === end) return;
    this.model.update(m => ({...m, variable: {...m.variable, start, end}}));
  }

  toAppQuestion(model: QuestionnaireVariableQuestionForm): AppQuestion {
    const entity = this._question;
    const window = this.windowMode() === 'absolute'
      ? {...model.variable, start: toInstant(model.variable.start), end: toInstant(model.variable.end)}
      : model.variable;
    // attribute_key only belongs to the "attribute" reserved variable; don't save a stale one.
    const variable = {...window, attribute_key: this.isAttributeVar() ? model.variable.attribute_key.trim() : undefined};
    return this.normalizeQuestion({
      ...entity,
      ...model,
      variable,
      isValid: this.isValid()
    });
  }

  normalizeQuestion(question: AppQuestion) {
    const updatedQuestion: AppQuestion = {
      id: question.id,
      field_name: question.field_name,
      field_type: question.field_type,
      field_label: {},
      required_field: true,
      conditionalLogic: question.conditionalLogic?.length ? question.conditionalLogic : undefined,
      branching_logic: question.branching_logic || undefined,
      variable: question.variable,
      isActive: question.isActive,
      isValid: question.isValid,
    }
    return updatedQuestion;
  }
}

const NUMERIC_QUESTION_ERROR = {kind: 'numericQuestion', message: 'ADMIN.SHARED.validatorError.numericQuestion'};
const END_AFTER_START_ERROR = {kind: 'endAfterStart', message: 'ADMIN.SHARED.validatorError.endAfterStart'};

function wholeNumberError(value: string) {
  return value === '' || /^\d+$/.test(value)
    ? null
    : {kind: 'wholeNumber', message: 'ADMIN.SHARED.validatorError.wholeNumber'};
}
