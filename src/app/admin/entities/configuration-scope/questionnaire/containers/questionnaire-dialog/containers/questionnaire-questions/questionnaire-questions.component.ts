import {Component, inject, OnInit, output} from '@angular/core';
import {AppQuestion, AppQuestionnaire} from '../../../../models/questionnaire';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray} from '@angular/cdk/drag-drop';
import {TranslatePipe} from '@ngx-translate/core';
import {QuestionButtonComponent} from './question-button/question-button.component';
import {MatButton} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {QuestionDialogComponent} from './question-dialog/question-dialog.component';
import {DialogMode} from '../../../../../../../base-entities/enums/dialog';
import {QUESTION_TYPES} from '../../components/question-type/question-type.registry';
import {QuestionnaireDialogStateService} from '../../services/questionnaire-dialog-state.service';
import {JsonPipe} from '@angular/common';
// import {QuestionMatrixButtonComponent} from './question-matrix-button/question-matrix-button.component';

export type AppUiQuestion = AppQuestion & {
  _dragId: string;
  valid?: boolean;
};

@Component({
  selector: 'app-questionnaire-questions',
  templateUrl: 'questionnaire-questions.component.html',
  imports: [
    CdkDropList,
    TranslatePipe,
    QuestionButtonComponent,
    MatButton,
    CdkDrag,
    JsonPipe,
    // QuestionMatrixButtonComponent,
  ],
  styles: `
    .cdk-drag-preview {
      background: white;
      border-radius: 8px;
      box-shadow:
        0 5px 5px -3px rgb(0 0 0 / 20%),
        0 8px 10px 1px rgb(0 0 0 / 14%),
        0 3px 14px 2px rgb(0 0 0 / 12%);
    }

    .cdk-drag-placeholder {
      background: #f3f4f6;
      border: 2px dashed #9ca3af;
      border-radius: 8px;
      opacity: 0.6;
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `
})
export class QuestionnaireQuestionsComponent implements OnInit {
  protected dialog = inject(MatDialog);
  protected dialogState = inject(QuestionnaireDialogStateService);

  protected readonly QUESTION_TYPES = QUESTION_TYPES;


  changeEvent = output<Partial<AppQuestionnaire>>();
  validEvent = output<boolean>();

  sections: AppUiQuestion[][] = [];

  ngOnInit() {
    // this.questions = this.dialogState.selectedQuestionnaire()?.questions?.map(q => ({
    //   ...q,
    //   _dragId: crypto.randomUUID(),
    //   valid: true,
    // })) ?? [];
    console.log('Class: QuestionnaireQuestionsComponent, Function: ngOnInit, Line 76 this.dialogState.selectedQuestionnaire()?.sections' , this.dialogState.selectedQuestionnaire()?.sections);
    this.sections = this.dialogState.selectedQuestionnaire()?.sections?.map(questions => {
      return questions.map(q => ({
        ...q,
        _dragId: crypto.randomUUID(),
        valid: true,
      }));
    }) ?? [];
    console.log('Class: QuestionnaireQuestionsComponent, Function: ngOnInit, Line 83 this.sections' , this.sections);
  }

  protected addQuestion(type: string) {
    if (type.includes('matrix')) {
      this.sections.push([]);
    } else {
      this.sections.push([{
        id: `${Date.now()}`,
        field_name: '',
        field_label: {},
        field_type: type,
        _dragId: crypto.randomUUID(),
      }]);
    }

    this.changeEvent.emit({sections: this.sections});
  }

  protected removeQuestion(sectionIndex: number, index: number) {
    this.sections = this.sections.map((questions, i) => {
      if (i === sectionIndex) {
        questions.splice(index, 1);
      }
      return questions;
    });

    this.sections = this.sections.filter(questions => questions.length);

    //this.sections.splice(index, 1);

    const isValid = this.sections.every(questions => questions.every(q => q.valid))
    // this.validEvent.emit(this.sections.every(q => q.valid));
    this.validEvent.emit(isValid);
    this.changeEvent.emit({sections: this.sections});
  }

  protected onSelectQuestion(sectionIndex: number, index: number, question: AppQuestion) {
    this.openQuestionDialog(sectionIndex, index, question);
  }

  protected onDrop(event: CdkDragDrop<any>) {
    moveItemInArray(
      this.sections,
      event.previousIndex,
      event.currentIndex
    );

    this.sections = [...this.sections];

    this.changeEvent.emit({sections: this.sections});
  }

  openQuestionDialog(sectionIndex: number, index: number, question: AppQuestion) {
    console.log('Class: QuestionnaireQuestionsComponent, Function: openQuestionDialog, Line 125 sectionIndex, index, question' , sectionIndex, index, question);
    const dialogRef = this.dialog.open(QuestionDialogComponent, {
      id: 'question-dialog',
      data: {id: 'question-dialog', entity: question, questions: this.sections, sectionIndex: sectionIndex, index: index, mode: DialogMode.EDIT},
      panelClass: 'tailwind-slide-panel',
      width: '70%',
      height: '100vh',
      position: {top: '0', right: '0'},
      hasBackdrop: true,
      disableClose: true,
      autoFocus: false,
      restoreFocus: false
    });

    const dialogActionSubscription =
      dialogRef.componentInstance.changeEvent.subscribe(
        (value) => {
          // this.sections = this.sections.map((q, i) => i === index ? {...q, ...value} : q);
          this.sections = this.sections.map((questions, sectionInd) => {
            const qs = questions.map((q, i) => i === index ? {...q, ...value} : q);
            return sectionInd === sectionIndex ? [...qs] : [...questions]
          });
          console.log('Class: QuestionnaireQuestionsComponent, Function: , Line 131 this.questions' , this.sections);
          const isValid = this.sections.every(questions => questions.every(q => q.valid))
          // this.validEvent.emit(this.sections.every(q => q.valid));
          this.validEvent.emit(isValid);
          // this.validEvent.emit(this.sections.every(q => q.valid));
          this.changeEvent.emit({sections: this.sections});
        }
      );

    dialogRef.afterClosed().subscribe(() => {
      dialogActionSubscription.unsubscribe();
    });
  }

  protected onMatrixQuestionChange(index: number, value: Partial<AppQuestion>) {
    console.log('^^^Class: QuestionnaireQuestionsComponent, Function: onMatrixQuestionChange, Line 143 value' , value);
    this.sections = this.sections.map((q, i) => i === index ? {...q, ...value} : q);
    console.log('Class: QuestionnaireQuestionsComponent, Function: onMatrixQuestionChange, Line 146 this.questions' , this.sections);
    const isValid = this.sections.every(questions => questions.every(q => q.valid))
    // this.validEvent.emit(this.sections.every(q => q.valid));
    this.validEvent.emit(isValid);
    // this.validEvent.emit(this.sections.every(q => q.valid));
    this.changeEvent.emit({sections: this.sections});
    // this.validEvent.emit(this.sections.every(q => q.valid));
    // this.changeEvent.emit({questions: this.sections});
  }
}
