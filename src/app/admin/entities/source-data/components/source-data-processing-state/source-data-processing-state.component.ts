import {Component, input} from "@angular/core";
import {ProcessingState} from '../../models/source-data';
import {TagComponent} from '../../../../../shared/components/tag/tag.component';

@Component({
  selector: 'app-source-data-processing-state',
  templateUrl: './source-data-processing-state.component.html',
  imports: [
    TagComponent,
  ]
})
export class SourceDataProcessingStateComponent {
  processingState = input<ProcessingState | null>();
}
