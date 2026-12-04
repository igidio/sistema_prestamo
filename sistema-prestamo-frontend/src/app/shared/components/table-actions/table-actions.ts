import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiDropdown } from '../../ui/ui-dropdown/ui-dropdown';
import { UiDropdownItem } from '../../ui/ui-dropdown-item/ui-dropdown-item';
import { UiIcon } from '../../ui/ui-icon/ui-icon';
import type { IconValue } from '../../ui/ui-icon/icons';
import type { UiColors } from '../../ui/ui-types';

export interface TableAction {
  label: string;
  icon: IconValue;
  on_click: () => void;
  danger?: boolean;
  variant?: UiColors;
  disabled?: boolean;
  hint?: string;
}

const action_icon_colors: Record<UiColors, string> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  accent: 'text-accent',
  neutral: 'text-base-content/70',
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  ghost: 'text-base-content/50',
};

@Component({
  selector: 'table-actions',
  imports: [UiDropdown, UiDropdownItem, UiIcon],
  templateUrl: './table-actions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableActions {
  idbutton = input.required<string>();
  actions = input.required<TableAction[]>();

  protected icon_class(action: TableAction): string {
    if (action.disabled) return 'text-lg text-base-content/40';
    if (action.danger) return 'text-lg text-error';

    return `text-lg ${action.variant ? action_icon_colors[action.variant] : ''}`;
  }
}
