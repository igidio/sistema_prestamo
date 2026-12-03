import { afterNextRender, Component, ElementRef, inject, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ModalService } from '../../services/modal.service';
import { ui_modal_sizes } from './ui-modal-properties';

@Component({
  selector: 'ui-modal',
  templateUrl: './ui-modal.html',
  imports: [NgTemplateOutlet],
})
export class UiModal {
  modal_service = inject(ModalService);
  modal_el = viewChild.required<ElementRef<HTMLDialogElement>>('modal_el');

  protected readonly dialog_classes = 'modal';

  protected get size_class(): string {
    return ui_modal_sizes[this.modal_service.size()].class;
  }

  protected get show_backdrop(): boolean {
    return this.modal_service.backdrop() === 'dynamic';
  }

  constructor() {
    afterNextRender(() => {
      this.modal_service.set_element(this.modal_el().nativeElement);
    });
  }
}
