import {
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OpcaoSelect } from '@models/admin.models';

@Component({
    selector: 'app-select',
    imports: [],
    host: {
        '(document:click)': 'aoClicarFora($event)',
    },
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => AdevSelectComponent),
            multi: true,
        },
    ],
    template: `
    <div class="adev-select-wrapper position-relative">
      <button
        type="button"
        class="adev-select-trigger form-control admin-input d-flex align-items-center justify-content-between text-start"
        [class.open]="aberto()"
        [disabled]="desabilitado()"
        (click)="alternar()"
      >
        <span class="d-flex align-items-center gap-2 text-truncate" [class.text-muted]="!opcaoSelecionada()">
          @if (exibirIcone() && opcaoSelecionada()) {
            <i [class]="opcaoSelecionada()!.valor + ' adev-select-icon'"></i>
          }
          <span class="text-truncate">{{ opcaoSelecionada()?.label ?? placeholder() }}</span>
        </span>
        <i class="fa-solid fa-chevron-down adev-select-chevron" [class.rotate]="aberto()"></i>
      </button>

      @if (aberto()) {
        <div class="adev-select-menu" [class.drop-up]="abrirParaCima()" role="listbox">
          @for (op of opcoes(); track op.valor) {
            <button
              type="button"
              class="adev-select-option"
              [class.selected]="op.valor === valorAtual()"
              (click)="selecionar(op)"
            >
              <span class="d-flex align-items-center gap-2 text-truncate">
                @if (exibirIcone()) {
                  <i [class]="'' + op.valor" style="width: 18px; text-align: center;"></i>
                }
                <span class="text-truncate">{{ op.label }}</span>
              </span>
              @if (op.valor === valorAtual()) {
                <i class="fa-solid fa-check text-warning"></i>
              }
            </button>
          } @empty {
            <div class="px-3 py-2 small text-muted">Carregando opções...</div>
          }
        </div>
      }
    </div>
  `,
    styles: [
        `
      .adev-select-trigger {
        cursor: pointer;
        background-color: #ffffff;
        gap: 0.75rem;

        .adev-select-icon {
          color: #0e2032;
        }

        &.open {
          border-color: #f9a728 !important;
          box-shadow: 0 0 0 0.2rem rgba(249, 167, 40, 0.18) !important;
        }
      }

      .adev-select-chevron {
        font-size: 0.75rem;
        color: #64748b;
        transition: transform 0.2s ease;
        flex-shrink: 0;

        &.rotate {
          transform: rotate(180deg);
          color: #0e2032;
        }
      }

      .adev-select-menu {
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        right: 0;
        background: #ffffff;
        border: 1px solid rgba(14, 32, 50, 0.1);
        border-radius: 16px;
        box-shadow: 0 16px 38px rgba(14, 32, 50, 0.14), 0 4px 10px rgba(14, 32, 50, 0.05);
        padding: 0.4rem;
        z-index: 1090;
        max-height: 360px;
        overflow-y: auto;
        animation: adevDropdownIn 0.16s ease-out;

        &.drop-up {
          top: auto;
          bottom: calc(100% + 6px);
        }
      }

      .adev-select-option {
        width: 100%;
        border: none;
        background: transparent;
        border-radius: 10px;
        padding: 0.55rem 0.8rem;
        font-size: 0.88rem;
        color: #0e2032;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        text-align: left;
        cursor: pointer;
        transition: background-color 0.15s ease;

        &:hover {
          background-color: #fdf5e7;
        }

        &.selected {
          background-color: rgba(249, 167, 40, 0.16);
          font-weight: 600;
        }
      }

      @keyframes adevDropdownIn {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      :host-context(.admin-shell.admin-dark) {
        .adev-select-trigger {
          background-color: #0b1726 !important;
          border-color: rgba(148, 163, 184, 0.28) !important;
          color: #f1f5f9 !important;

          .adev-select-icon {
            color: #fbbf24 !important;
          }
        }

        .adev-select-chevron {
          color: #94a3b8;

          &.rotate {
            color: #f9a728;
          }
        }

        .adev-select-menu {
          background: #112236;
          border-color: rgba(148, 163, 184, 0.24);
          box-shadow: 0 16px 38px rgba(0, 0, 0, 0.48);
        }

        .adev-select-option {
          color: #e2e8f0;

          &:hover {
            background-color: rgba(249, 167, 40, 0.14);
          }

          &.selected {
            background-color: rgba(249, 167, 40, 0.22);
            color: #fbbf24;
          }
        }
      }
    `,
    ]
})
export class AdevSelectComponent<T = unknown> implements ControlValueAccessor {
  private elementRef = inject(ElementRef<HTMLElement>);

  opcoes = input<OpcaoSelect<T>[]>([]);
  placeholder = input<string>('Selecione...');
  exibirIcone = input<boolean>(false);
  abrirParaCima = input<boolean>(false);

  aberto = signal(false);
  valorAtual = signal<T | null>(null);
  desabilitado = signal(false);

  opcaoSelecionada = computed(() =>
    this.opcoes().find((o) => o.valor === this.valorAtual())
  );

  private onChange: (val: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  aoClicarFora(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.aberto.set(false);
    }
  }

  alternar(): void {
    if (this.desabilitado()) return;
    this.aberto.update((v) => !v);
    this.onTouched();
  }

  selecionar(opcao: OpcaoSelect<T>): void {
    this.valorAtual.set(opcao.valor);
    this.onChange(opcao.valor);
    this.onTouched();
    this.aberto.set(false);
  }

  writeValue(val: T | null): void {
    this.valorAtual.set(val);
  }

  registerOnChange(fn: (val: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.desabilitado.set(isDisabled);
  }
}
