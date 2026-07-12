import {Component, inject, OnDestroy, OnInit, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {TranslatePipe} from '@ngx-translate/core';
import {AppQuestionnaire, AppQuestionnaireLanguage} from '../../../../models/questionnaire';
import {ValidatorError} from '../../../../../../../../shared/utils/validators';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {MatError, MatFormField, MatInput} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {debounceTime} from 'rxjs/operators';
import {Subscription} from 'rxjs';
import {QuestionnaireDialogStateService} from '../../services/questionnaire-dialog-state.service';
import {UNITS} from '../../models/unit';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';

interface NotificationsFormModel {
  notification: {
    title: string;
    text: string;
  };
  reminders: {
    enabled: boolean;
    unit: string;
    amount: string;
    repeat: string;
  };
}

@Component({
  selector: 'app-questionnaire-notifications',
  templateUrl: 'questionnaire-notifications.component.html',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    MatSlideToggle,
    MatFormField,
    MatInput,
    MatSelect,
    MatOption,
    CdkTextareaAutosize,
    MatError,
  ]
})
export class QuestionnaireNotificationsComponent implements OnInit, OnDestroy {
  protected dialogState = inject(QuestionnaireDialogStateService);

  protected readonly UNITS = UNITS;
  protected readonly ValidatorError = ValidatorError;

  valid = output<boolean>();

  form = new FormGroup({
    notification: new FormGroup({
      title: new FormControl<string>('', {nonNullable: true}),
      text: new FormControl<string>('', {nonNullable: true}),
    }),
    reminders: new FormGroup({
      enabled: new FormControl<boolean>(false, {nonNullable: true}),
      unit: new FormControl<string>('', {nonNullable: true}),
      amount: new FormControl<string>('', {nonNullable: true}),
      repeat: new FormControl<string>('', {nonNullable: true}),
    }),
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
  ): NotificationsFormModel {
    return {
      notification: {
        title: questionnaire.schedule.notification?.title?.[language.code] ?? '',
        text: questionnaire.schedule.notification?.text?.[language.code] ?? '',
      },
      reminders: {
        enabled: questionnaire.schedule.reminders?.enabled ?? false,
        unit: questionnaire.schedule.reminders?.unit ?? '',
        amount: questionnaire.schedule.reminders?.amount ?? '',
        repeat: questionnaire.schedule.reminders?.repeat ?? '',
      }
    };
  }

  merge(
    questionnaire: AppQuestionnaire | undefined,
    form: NotificationsFormModel,
    language: AppQuestionnaireLanguage
  ): AppQuestionnaire {
    return {
      ...questionnaire,
      schedule: {
        ...questionnaire?.schedule,
        notification: {
          ...questionnaire?.schedule.notification,
          title: {
            ...questionnaire?.schedule.notification?.title,
            [language.code]: form.notification.title
          },
          text: {
            ...questionnaire?.schedule.notification?.text,
            [language.code]: form.notification.text
          },
        },
        reminders: {
          enabled: form.reminders.enabled,
          unit: form.reminders.unit,
          amount: form.reminders.amount,
          repeat: form.reminders.repeat,
        }
      },
    } as AppQuestionnaire;
  }


  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }
}
