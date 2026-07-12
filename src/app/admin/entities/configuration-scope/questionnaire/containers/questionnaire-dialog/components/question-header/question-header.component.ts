import {Component, inject, input} from '@angular/core'
import {ReplacePlaceholdersPipe} from '../../pipes/replace-placeholders.pipe';
import {JsonPipe} from '@angular/common';
import {AppQuestionnaireLanguage, AppQuestionnaireQuestion} from '../../../../models/questionnaire';
import {QuestionnaireDialogStateService} from '../../services/questionnaire-dialog-state.service';

@Component({
  selector: 'app-question-header',
  imports: [ReplacePlaceholdersPipe, JsonPipe],
  templateUrl: './question-header.component.html',
})
export class QuestionHeaderComponent {
  question = input.required<AppQuestionnaireQuestion>();
  language = input<AppQuestionnaireLanguage>();
  label = input<boolean>(true);
  sectionHeader = input<boolean>(true);
  note = input<boolean>(true);

  questionnaireStateService = inject(QuestionnaireDialogStateService);

}
