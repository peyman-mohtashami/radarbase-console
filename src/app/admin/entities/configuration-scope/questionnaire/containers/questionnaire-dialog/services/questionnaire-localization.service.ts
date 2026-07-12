import {
  AppQuestionnaire, AppQuestionnaireLanguage,
  AppQuestionnaireLocalized,
  AppQuestionnaireLocalizedString
} from '../../../models/questionnaire';

export class LocalizationHelper {

  static translate(
    value: AppQuestionnaireLocalizedString | undefined,
    language: AppQuestionnaireLanguage,
    fallbackLanguage: AppQuestionnaireLanguage
  ): string {

    if (!value) {
      return '';
    }

    return (
      value[language.code] ??
      value[fallbackLanguage.code] ??
      ''
    );
  }
}

export class QuestionnaireLocalizationService {

  static localize(
    questionnaire: AppQuestionnaire,
    language: AppQuestionnaireLanguage
  ): AppQuestionnaireLocalized {

    return {
      id: questionnaire.id,
      name: questionnaire.name,
      version: questionnaire.version,
      modelVersion: questionnaire.modelVersion,
      schedule: questionnaire.schedule,
      title: LocalizationHelper.translate(
        questionnaire.title,
        language,
        questionnaire.defaultLanguage
      ),
      description: LocalizationHelper.translate(
        questionnaire.description,
        language,
        questionnaire.defaultLanguage
      ),
      estimatedCompletionTime: questionnaire.estimatedCompletionTime,
      showInCalendar: questionnaire.showInCalendar,
      isDemo: questionnaire.isDemo,
      order: questionnaire.order,
      showIntroduction: questionnaire.showIntroduction,
      startText: LocalizationHelper.translate(
        questionnaire.startText,
        language,
        questionnaire.defaultLanguage
      ),
      endText: LocalizationHelper.translate(
        questionnaire.endText,
        language,
        questionnaire.defaultLanguage
      ),
      warningEnabled: questionnaire.warningEnabled,
      warn: LocalizationHelper.translate(
        questionnaire.warn,
        language,
        questionnaire.defaultLanguage
      ),
      isActive: questionnaire.isActive,
      isValid: questionnaire.isValid,
      _name: questionnaire._name,
      _search: questionnaire._search,
      questions: questionnaire.questions.map(q => ({
        id: q.id,
        field_name: q.field_name,
        field_type: q.field_type,
        required_field: q.required_field,
        field_label: LocalizationHelper.translate(
          q.field_label,
          language,
          questionnaire.defaultLanguage
        ),
        section_header: LocalizationHelper.translate(
          q.section_header,
          language,
          questionnaire.defaultLanguage
        ),
        select_choices_or_calculations: q.select_choices_or_calculations?.map(option => ({
          id: option.id,
          code: option.code,
          label: LocalizationHelper.translate(
            option.label,
            language,
            questionnaire.defaultLanguage
          )
        })),
        text_validation_type_or_show_slider_number: q.text_validation_type_or_show_slider_number,
        text_validation_min: q.text_validation_min,
        text_validation_max: q.text_validation_max,
        field_annotation: q.field_annotation,
        field_note: LocalizationHelper.translate(
          q.field_note,
          language,
          questionnaire.defaultLanguage
        ),
        range: q.range ? {
          min: q.range.min,
          max: q.range.max,
          step: q.range.step,
          labelLeft: LocalizationHelper.translate(
            q.range.labelLeft,
            language,
            questionnaire.defaultLanguage
          ),
          labelRight: LocalizationHelper.translate(
            q.range.labelRight,
            language,
            questionnaire.defaultLanguage
          ),
        } : undefined,
        matrix_group_name: q.matrix_group_name,
        branching_logic: q.branching_logic,
        conditionalLogic: q.conditionalLogic,
        show_selected_label: q.show_selected_label,
        multi_line: q.multi_line,
        calculation_fn: q.calculation_fn,
        calculation_args: q.calculation_args,
        date_type: q.date_type,
        isValid: q.isValid,
        visible: q.visible,
      }))
    };
  }
}

export class TranslationHelper {

  static isTranslated(
    value: AppQuestionnaireLocalizedString | undefined,
    language: AppQuestionnaireLanguage
  ): boolean {

    return !!value?.[language.code]?.trim();

  }

}
