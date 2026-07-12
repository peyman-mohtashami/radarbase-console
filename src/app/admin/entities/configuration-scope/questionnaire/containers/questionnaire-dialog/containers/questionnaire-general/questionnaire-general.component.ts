import {Component, inject, input, OnDestroy, OnInit, output} from '@angular/core';
import {MatError, MatFormField, MatInput} from '@angular/material/input';
import {AbstractControl, FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {TranslatePipe} from '@ngx-translate/core';
import {
  MatSelectAutocompleteAdapter,
  MatSelectAutocompleteComponent,
} from '../../../../../../../../shared/components/mat-select-autocomplete/mat-select-autocomplete.component';
import {
  AppQuestionnaire,
  AppQuestionnaireLanguage,
  ISO_LANGUAGES
} from '../../../../models/questionnaire';
import {Validator, ValidatorError} from '../../../../../../../../shared/utils/validators';
import {Subscription} from 'rxjs';
import {debounceTime} from 'rxjs/operators';
import {QuestionnaireDialogStateService} from '../../services/questionnaire-dialog-state.service';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';

interface GeneralFormModel {
  name: string;
  defaultLanguage: AppQuestionnaireLanguage;
  title: string;
  description: string;
}

@Component({
  selector: 'app-questionnaire-general',
  templateUrl: 'questionnaire-general.component.html',
  imports: [
    MatError,
    MatFormField,
    MatInput,
    MatSelectAutocompleteComponent,
    ReactiveFormsModule,
    TranslatePipe,
    CdkTextareaAutosize,
  ]
})
export class QuestionnaireGeneralComponent implements OnInit, OnDestroy {
  protected dialogState = inject(QuestionnaireDialogStateService);

  protected readonly ISO_LANGUAGES = ISO_LANGUAGES;
  protected readonly ValidatorError = ValidatorError;

  questionnaires = input.required<AppQuestionnaire[] | null>();

  valid = output<boolean>();

  form = new FormGroup({
    name: new FormControl<string>('', {
      validators: [Validator.requiredValidator, Validator.stringIdValidator],
      nonNullable: true
    }),
    defaultLanguage: new FormControl<AppQuestionnaireLanguage>({code: 'en', label: 'English'}, {nonNullable: true}),
    title: new FormControl<string>('', {nonNullable: true}),
    description: new FormControl<string>('', {nonNullable: true}),
  });

  private subscription?: Subscription;

  ngOnInit() {
    this.form.controls.name.addValidators(this.duplicateValidator);
    this.form.controls.name.updateValueAndValidity();

    this.subscription = this.form.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(() => {
      const appQuestionnaire = this.dialogState.selectedQuestionnaire();

      const updated = this.merge(appQuestionnaire, this.form.getRawValue(), this.form.getRawValue().defaultLanguage);
      const languages = appQuestionnaire?.languages ?? [];
      const language = this.form.getRawValue().defaultLanguage;
      if (!languages.find((l) => l.code === language.code)) {
        languages.push(language);
      }
      this.dialogState.selectedQuestionnaire.set({...updated, languages});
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
  ): GeneralFormModel {
    return {
      name: questionnaire.name ?? '',
      defaultLanguage: questionnaire.defaultLanguage ?? 'en',
      title: questionnaire.title?.[language.code] ?? '',
      description: questionnaire.description?.[language.code] ?? ''
    };
  }

  merge(
    questionnaire: AppQuestionnaire | undefined,
    form: GeneralFormModel,
    language: AppQuestionnaireLanguage
  ): AppQuestionnaire {
    return {
      ...questionnaire,
      name: form.name,
      defaultLanguage: form.defaultLanguage,
      title: {
        ...questionnaire?.title,
        [language.code]: form.title
      },
      description: {
        ...questionnaire?.description,
        [language.code]: form.description
      }
    } as AppQuestionnaire;
  }

  private duplicateValidator = (control: AbstractControl) => {
    return (this.questionnaires() ?? []).find(entity =>
      control.value === entity._name && this.dialogState.selectedQuestionnaire()?._name !== entity._name
    )
      ? {duplicate: true}
      : null;
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  languageAdapter: MatSelectAutocompleteAdapter<AppQuestionnaireLanguage> = {
    value: l => l.code,
    label: l => l.label
  };
}
