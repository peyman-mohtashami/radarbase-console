import {Component, inject, OnDestroy, OnInit, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {TranslatePipe} from '@ngx-translate/core';
import {AppQuestionnaire, AppQuestionnaireLanguage} from '../../../../models/questionnaire';
import {ValidatorError} from '../../../../../../../../shared/utils/validators';
import {debounceTime} from 'rxjs/operators';
import {Subscription} from 'rxjs';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {MatError, MatFormField, MatInput} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {QuestionnaireDialogStateService} from '../../services/questionnaire-dialog-state.service';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';

interface CustomMessagesFormModel {
  showIntroduction: string;
  startText: string;
  endText: string;
  warningEnabled: boolean;
  warn: string;
  estimatedCompletionTime: string;
}

@Component({
  selector: 'app-questionnaire-custom-messages',
  templateUrl: 'questionnaire-custom-messages.component.html',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    MatSlideToggle,
    MatFormField,
    MatInput,
    MatSelect,
    MatOption,
    MatError,
    CdkTextareaAutosize,
  ]
})
export class QuestionnaireCustomMessagesComponent implements OnInit, OnDestroy {
  protected dialogState = inject(QuestionnaireDialogStateService);

  protected readonly ValidatorError = ValidatorError;

  valid = output<boolean>();

  form = new FormGroup({
    showIntroduction: new FormControl<string>('no', {nonNullable: true}),
    startText: new FormControl<string>('', {nonNullable: true}),
    endText: new FormControl<string>('', {nonNullable: true}),
    warningEnabled: new FormControl<boolean>(false, {nonNullable: true}),
    warn: new FormControl<string>('', {nonNullable: true}),
    estimatedCompletionTime: new FormControl<string>('', {nonNullable: true}),
  });

  private subscription?: Subscription;

  ngOnInit() {
    this.subscription = this.form.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(() => {
      const appQuestionnaire = this.dialogState.selectedQuestionnaire()!;
      const updated = this.merge(appQuestionnaire, this.form.getRawValue(), appQuestionnaire?.defaultLanguage);
      this.dialogState.selectedQuestionnaire.set(updated);
      this.valid.emit(this.form.valid);
    });

    const appQuestionnaire = this.dialogState.selectedQuestionnaire();
    if (appQuestionnaire) {
      const model = this.toFormModel(appQuestionnaire, appQuestionnaire.defaultLanguage ?? 'en');
      this.form.patchValue(model);
      this.valid.emit(this.form.valid);
    }
  }

  toFormModel(
    questionnaire: AppQuestionnaire,
    language: AppQuestionnaireLanguage
  ): CustomMessagesFormModel {
    return {
      showIntroduction: questionnaire.showIntroduction ?? '',
      startText: questionnaire.startText?.[language.code] ?? '',
      endText: questionnaire.endText?.[language.code] ?? '',
      warningEnabled: questionnaire.warningEnabled ?? false,
      warn: questionnaire.warn?.[language.code] ?? '',
      estimatedCompletionTime: questionnaire.estimatedCompletionTime ?? '',
    };
  }

  merge(
    questionnaire: AppQuestionnaire | undefined,
    form: CustomMessagesFormModel,
    language: AppQuestionnaireLanguage
  ): AppQuestionnaire {
    return {
      ...questionnaire,
      showIntroduction: form.showIntroduction,
      startText: {
        ...questionnaire?.startText,
        [language.code]: form.startText
      },
      endText: {
        ...questionnaire?.endText,
        [language.code]: form.endText
      },
      warningEnabled: form.warningEnabled,
      warn: {
        ...questionnaire?.warn,
        [language.code]: form.warn
      },
      estimatedCompletionTime: form.estimatedCompletionTime,
    } as AppQuestionnaire;
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }
}
