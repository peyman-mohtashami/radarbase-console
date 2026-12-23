import {AfterViewInit, Component, effect, inject, signal} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {MatError, MatFormField, MatHint, MatInput} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {form, FormField} from '@angular/forms/signals';
import {
  QuestionTemplateVariable,
} from '../../model/template-field.model';
import {animateDialogIn, animateDialogOut} from '../../../../../../../../shared/utils/dialog.util';
import {TranslatePipe} from '@ngx-translate/core';
import {requiredField} from '../../../../../../../../../shared/utils/signal-form-validators';
import {QuestionnaireStore} from '../../../../../../services/questionnaire.store';
// import {QUESTION_TYPES} from '../../../questionnaire-questions/questionnaire-questions.component';
import {injectTopicOptions} from '../../../../../../services/topic.service';

export interface TemplateVariableForm {
  id: string
  name: string
  type: "reservedVariable" | "questionnaire" | "topic"
  reservedVariable: string
  questionId: string
  questionnaireId: string
  method: string
  start: string
  end: string
  function: string
  topic: string
  topicVariable: string
}

@Component({
  selector: 'app-variable-dialog',
  imports: [
    MatFormField,
    MatInput,
    MatButton,
    MatOption,
    MatSelect,
    MatDialogContent,
    MatDialogTitle,
    FormField,
    TranslatePipe,
    MatError,
    MatHint,
  ],
  templateUrl: './variable-dialog.component.html'
})
export class VariableDialogComponent implements AfterViewInit {
  private readonly dialogRef = inject(MatDialogRef<VariableDialogComponent>);
  store = inject(QuestionnaireStore);
  dialogData = inject(MAT_DIALOG_DATA) as {
    id: string;
    mode: string;
    entity?: QuestionTemplateVariable;
    // questionIndex: number;
  };

  selectModel = signal<QuestionTemplateVariable | null>(null);
  protected selectForm = form(this.selectModel, (schema) => {
    requiredField(schema);
  })

  model = signal<TemplateVariableForm>({
    id: this.dialogData.entity?.id ?? `v_${crypto.randomUUID()}`,
    name: this.dialogData.entity?.name ?? '',
    type: this.dialogData.entity?.type ?? 'questionnaire',
    reservedVariable: this.dialogData.entity?.reservedVariable ?? '',
    questionId: this.dialogData.entity?.questionId ?? '',
    questionnaireId: this.dialogData.entity?.questionnaireId ?? '',
    method: this.dialogData.entity?.method ?? 'value',
    start: this.dialogData.entity?.start ?? '',
    end: this.dialogData.entity?.end ?? '',
    function: this.dialogData.entity?.function ?? '',
    topic: this.dialogData.entity?.topic ?? '',
    topicVariable: this.dialogData.entity?.topicVariable ?? '',
  });

  protected form = form(this.model, (schema) => {

    requiredField(schema.name);
    requiredField(schema.type);
    requiredField(schema.method, {when: ({valueOf}) => ['topic', 'questionnaire', 'question'].includes(valueOf(schema.type)) });
    requiredField(schema.reservedVariable!, {when: ({valueOf}) => ['reservedVariable'].includes(valueOf(schema.type)) });
    requiredField(schema.questionId!, {when: ({valueOf}) => ['question', 'questionnaire'].includes(valueOf(schema.type)) });
    requiredField(schema.questionnaireId!, {when: ({valueOf}) => ['questionnaire'].includes(valueOf(schema.type)) });
    requiredField(schema.topic!, {when: ({valueOf}) => ['topic'].includes(valueOf(schema.type)) });
    requiredField(schema.topicVariable!, {when: ({valueOf}) => ['topic'].includes(valueOf(schema.type)) });
  });

  protected topicOptions = injectTopicOptions(
    () => this.model().topic,
    () => this.model().topicVariable,
  );

  constructor() {
    // A field belongs to a topic: clear the selected field when the topic changes.
    let previousTopic = this.model().topic;
    effect(() => {
      const topic = this.form.topic().value();
      if (topic !== previousTopic) {
        previousTopic = topic;
        this.model.update(m => ({...m, topicVariable: ''}));
      }
    });
  }

  RESERVED_VARIABLES = [
    {value: "enrolmentDate", label: "Enrolment Date"},
    {value: "subjectId", label: "Subject ID"},
  ];

  METHODS = [
    {
      value: 'average',
      label: 'Average',
    },
    {
      value: 'sum',
      label: 'Sum',
    },
    {
      value: 'min',
      label: 'Minimum',
    },
    {
      value: 'max',
      label: 'Maximum',
    },
    {
      value: 'first',
      label: 'First',
    },
    {
      value: 'last',
      label: 'Last',
    }
  ]

  ngAfterViewInit() {
    animateDialogIn(this.dialogData.id);
  }

  close() {
    animateDialogOut(this.dialogData.id, this.dialogRef);
  }

  protected save(): void {
    const selectModel = this.selectModel();
    if (this.dialogData.mode === 'insert' && selectModel) {
      this.dialogRef.close(selectModel);
    } else {
      const model = this.model();
      const {id, name, type, reservedVariable, questionId, questionnaireId, method, start, end, function: func, topic, topicVariable} = model;
      const variable: QuestionTemplateVariable = {
        id,
        name,
        type,
        reservedVariable: reservedVariable || undefined,
        questionId: questionId || undefined,
        questionnaireId: questionnaireId || undefined,
        method: method || undefined,
        start: start || undefined,
        end: end || undefined,
        function: func || undefined,
        topic: topic || undefined,
        topicVariable: topicVariable || undefined,
      };

      const entity = this.store.selected()!;
      let updatedVariables = [...(entity.variables ?? []) ];
      switch(this.dialogData.mode){
        case 'add':
        case 'insert':
          updatedVariables = [...updatedVariables, variable];
          break;
        case 'edit':
          updatedVariables = updatedVariables.map(i => i.id === variable.id ? variable : i);
          break;
        case 'delete':
          updatedVariables = updatedVariables.filter(i => i.id !== variable.id);
          break;
      }
      this.store.selected.set({
        ...entity,
        variables: updatedVariables
      });
      this.dialogRef.close(variable);
    }
  }

  protected addNewVariableEnabled = false;

  protected createNewVariable() {
    this.selectModel.set(null);
    this.addNewVariableEnabled = true;
  }
}
