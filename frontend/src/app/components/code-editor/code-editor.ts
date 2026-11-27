import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  input,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';
import { basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

@Component({
  selector: 'app-code-editor',
  template: `<div #host class="h-full w-full overflow-hidden"></div>`,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
      }
      :host ::ng-deep .cm-editor {
        height: 100%;
        font-size: 13.5px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }
      :host ::ng-deep .cm-scroller {
        overflow: auto;
      }
    `,
  ],
})
export class CodeEditorComponent implements AfterViewInit, OnDestroy {
  readonly code = input.required<string>();
  readonly codeChange = output<string>();
  readonly save = output<void>();

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private view: EditorView | null = null;
  private isApplyingExternal = false;

  constructor() {
    effect(() => {
      const incoming = this.code();
      if (!this.view) return;
      const current = this.view.state.doc.toString();
      if (incoming !== current) {
        this.isApplyingExternal = true;
        this.view.dispatch({
          changes: { from: 0, to: current.length, insert: incoming },
        });
        this.isApplyingExternal = false;
      }
    });
  }

  ngAfterViewInit(): void {
    const saveKeymap = keymap.of([
      {
        key: 'Mod-s',
        run: () => {
          this.save.emit();
          return true;
        },
      },
      indentWithTab,
    ]);

    const state = EditorState.create({
      doc: this.code(),
      extensions: [
        basicSetup,
        javascript({ typescript: true }),
        oneDark,
        saveKeymap,
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !this.isApplyingExternal) {
            this.codeChange.emit(update.state.doc.toString());
          }
        }),
      ],
    });

    this.view = new EditorView({
      state,
      parent: this.host().nativeElement,
    });
  }

  ngOnDestroy(): void {
    this.view?.destroy();
    this.view = null;
  }
}
