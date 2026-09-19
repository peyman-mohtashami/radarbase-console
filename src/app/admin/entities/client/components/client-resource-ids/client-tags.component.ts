import {Component, input} from "@angular/core";
import {TagComponent} from '../../../../../shared/components/tag/tag.component';

@Component({
  selector: 'app-client-tags',
  templateUrl: './client-tags.component.html',
  imports: [
    TagComponent,
  ]
})
export class ClientTagsComponent {
  readonly colorClass = input<string>('')
  readonly tags = input<string[] | null>();
}
