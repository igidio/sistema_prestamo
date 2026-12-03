import { booleanAttribute, Component, input } from '@angular/core';
import { ui_collapse_icons, type UiCollapseIcons } from './ui-collapse-properties';

@Component({
  selector: 'ui-collapse',
  templateUrl: './ui-collapse.html',
  imports: [],
})
export class UiCollapse {
  title = input.required<string>();
  click_type = input<'again' | 'outside'>('again');
  unwrap = input(false, { transform: booleanAttribute });
  icons = input<UiCollapseIcons>('arrow');
  icon_position = input<'start' | 'end'>('end');

  protected readonly input_id = `ui-collapse-${Math.random().toString(36)}`;

  protected get collapse_classes(): string {
    const classes: string[] = ['collapse'];
    if (!this.unwrap()) {
      classes.push('bg-base-100', 'border', 'border-base-300');
    }
    classes.push(ui_collapse_icons[this.icons()].class);
    return classes.join(' ');
  }

  protected get title_classes(): string {
    const classes = ['collapse-title', 'font-semibold'];
    if (this.icon_position() === 'start') {
      classes.push('after:start-5', 'after:end-auto', 'pe-4', 'ps-12');
    }
    return classes.join(' ');
  }
}
