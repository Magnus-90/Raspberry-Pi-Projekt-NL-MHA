import { AfterViewInit, Component, ElementRef, OnDestroy, inject, signal, viewChild } from '@angular/core';
import SimpleKeyboard from 'simple-keyboard';

const LAYOUT = {
  default: [
    '1 2 3 4 5 6 7 8 9 0 {bksp}',
    'q w e r t z u i o p ü',
    'a s d f g h j k l ö ä',
    '{shift} y x c v b n m , . -',
    '{space} {enter}',
  ],
  shift: [
    '! " § $ % & / ( ) = {bksp}',
    'Q W E R T Z U I O P Ü',
    'A S D F G H J K L Ö Ä',
    '{shift} Y X C V B N M ; : _',
    '{space} {enter}',
  ],
};

const DISPLAY = { '{bksp}': '⌫', '{shift}': '⇧', '{enter}': 'Fertig', '{space}': 'Leertaste' };

@Component({
  selector: 'app-keyboard',
  imports: [],
  templateUrl: './keyboard.html',
  styleUrl: './keyboard.scss',
})
export class Keyboard implements AfterViewInit, OnDestroy {
  private host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private root = inject<ElementRef<HTMLElement>>(ElementRef);
  public open = signal(false);
  private keyboard?: SimpleKeyboard;
  private target: HTMLInputElement | null = null;
  private shift = false;

  ngAfterViewInit() {
    try {
      this.keyboard = new SimpleKeyboard(this.host().nativeElement, {
        layout: LAYOUT,
        display: DISPLAY,
        onChange: (value) => this.write(value),
        onKeyPress: (button) => this.onKey(button),
      });
    } catch (e) {
      console.error('Keyboard konnte nicht erstellt werden', e);
      return;
    }
    document.addEventListener('focusin', this.onFocus);
  }

  ngOnDestroy() {
    document.removeEventListener('focusin', this.onFocus);
    this.keyboard?.destroy();
  }

  private onFocus = (event: FocusEvent) => {
    const el = event.target;
    const area = this.root.nativeElement.parentElement;
    if (el instanceof HTMLInputElement
        && (el.type === 'text' || el.type === 'password')
        && area?.contains(el)) {
      this.target = el;
      this.keyboard?.setInput(el.value);
      this.open.set(true);
    }
  };

  private write(value: string) {
    if (!this.target) { return; }
    this.target.value = value;
    this.target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  private onKey(button: string) {
    if (button === '{enter}') {
      this.open.set(false);
    } else if (button === '{shift}') {
      this.shift = !this.shift;
      this.keyboard?.setOptions({ layoutName: this.shift ? 'shift' : 'default' });
    }
  }
}