import {Injectable, signal} from "@angular/core";
import {AppQuestionnaire, AppQuestionnaireLanguage, AppQuestionnaireQuestion} from '../../../models/questionnaire';
// import {
//   RadarOption
// } from '../../../../../../../shared/components/mat-select-autocomplete/mat-select-autocomplete.component';

@Injectable({providedIn: 'root'})
export class QuestionnaireDialogStateService {
  selectedQuestionnaire = signal<AppQuestionnaire | undefined>(undefined);
  selectedQuestion = signal<AppQuestionnaireQuestion | null>(null);
  selectedQuestionIndex = signal<number | null>(null);
  selectedLanguage = signal<string | null>(null);
  //
  defaultLanguage = signal<AppQuestionnaireLanguage>({code: 'en', label: 'English'});
}
