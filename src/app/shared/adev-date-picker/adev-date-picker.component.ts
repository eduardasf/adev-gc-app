import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  forwardRef,
  HostListener,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

interface DiaCalendarioPicker {
  dia: number;
  iso: string;
  mesAtual: boolean;
  ehHoje: boolean;
  selecionado: boolean;
  desabilitado: boolean;
}

const MESES_NOMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AdevDatePickerComponent),
      multi: true,
    },
  ],
  template: `
    <div class="adev-datepicker position-relative">
      <button
        #triggerBtn
        type="button"
        class="select-trigger adev-date-trigger w-100 d-flex align-items-center justify-content-between gap-2"
        [class.open]="aberto()"
        [disabled]="desabilitado()"
        (click)="alternar()"
        [attr.aria-expanded]="aberto()"
      >
        <span [class.text-muted]="!valor()">
          {{ textoExibido() }}
        </span>
        <i class="fa-regular fa-calendar adev-date-icon"></i>
      </button>

      @if (aberto()) {
        <div
          class="select-dropdown adev-date-popover p-3"
          [class.com-horario]="incluirHorario()"
          [style.top]="popoverPos().top"
          [style.left]="popoverPos().left"
          (click)="$event.stopPropagation()"
        >
          <div [class.d-flex]="incluirHorario()" [class.gap-3]="incluirHorario()">
            <div class="flex-grow-1">
              <!-- Cabeçalho Mês / Ano -->
              <div class="d-flex align-items-center justify-content-between gap-1 mb-2">
                <button
                  type="button"
                  class="adev-date-nav-btn"
                  [disabled]="!podeMesAnterior()"
                  (click)="mudarMes(-1)"
                  aria-label="Mês anterior"
                >
                  <i class="fa-solid fa-chevron-left"></i>
                </button>

                <div class="d-flex align-items-center gap-1">
                  <select
                    class="adev-date-header-select"
                    (change)="aoMudarMesSelect($event)"
                    aria-label="Mês"
                  >
                    @for (nome of meses; track $index) {
                      <option [value]="$index" [selected]="$index === mesVisivel()">{{ nome }}</option>
                    }
                  </select>

                  <select
                    class="adev-date-header-select"
                    (change)="aoMudarAnoSelect($event)"
                    aria-label="Ano"
                  >
                    @for (ano of opcoesAnos(); track ano) {
                      <option [value]="ano" [selected]="ano === anoVisivel()">{{ ano }}</option>
                    }
                  </select>
                </div>

                <button
                  type="button"
                  class="adev-date-nav-btn"
                  [disabled]="!podeProximoMes()"
                  (click)="mudarMes(1)"
                  aria-label="Próximo mês"
                >
                  <i class="fa-solid fa-chevron-right"></i>
                </button>
              </div>

              <!-- Dias da semana -->
              <div class="adev-date-grid adev-date-weekdays mb-1">
                @for (d of diasSemana; track $index) {
                  <span>{{ d }}</span>
                }
              </div>

              <!-- Grade de dias -->
              <div class="adev-date-grid">
                @for (celula of diasGrade(); track celula.iso) {
                  <button
                    type="button"
                    class="adev-date-day"
                    [class.outro-mes]="!celula.mesAtual"
                    [class.hoje]="celula.ehHoje"
                    [class.selecionado]="celula.selecionado"
                    [disabled]="celula.desabilitado"
                    (click)="selecionarDia(celula)"
                  >
                    {{ celula.dia }}
                  </button>
                }
              </div>
            </div>

            @if (incluirHorario()) {
              <div class="adev-time-panel d-flex flex-column ps-3 border-start">
                <div class="adev-time-title text-center mb-2">
                  <i class="fa-regular fa-clock me-1"></i>
                  <span>{{ horaSelecionada() }}:{{ minutoSelecionado() }}</span>
                </div>

                <div class="adev-time-labels d-flex gap-1 mb-1">
                  <span>Hora</span>
                  <span>Min</span>
                </div>

                <div class="adev-time-cols d-flex gap-1">
                  <div class="adev-time-col">
                    @for (h of horasLista; track h) {
                      <button
                        type="button"
                        class="adev-time-item"
                        [class.ativo]="h === horaSelecionada()"
                        (click)="selecionarHora(h)"
                      >
                        {{ h }}
                      </button>
                    }
                  </div>
                  <div class="adev-time-col">
                    @for (m of minutosLista; track m) {
                      <button
                        type="button"
                        class="adev-time-item"
                        [class.ativo]="m === minutoSelecionado()"
                        (click)="selecionarMinuto(m)"
                      >
                        {{ m }}
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Rodapé Limpar / Hoje / OK -->
          <div class="d-flex align-items-center justify-content-between pt-2 mt-2 border-top">
            @if (permitirLimpar()) {
              <button type="button" class="adev-date-footer-btn" (click)="limpar()">
                Limpar
              </button>
            } @else {
              <span></span>
            }

            <div class="d-flex align-items-center gap-2">
              <button
                type="button"
                class="adev-date-footer-btn hoje-btn"
                [disabled]="hojeDesabilitado()"
                (click)="selecionarHoje()"
              >
                Hoje
              </button>
              @if (incluirHorario()) {
                <button
                  type="button"
                  class="adev-date-footer-btn ok-btn"
                  (click)="fechar()"
                >
                  OK
                </button>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdevDatePickerComponent implements ControlValueAccessor {
  private elementRef = inject(ElementRef<HTMLElement>);

  min = input<string>('');
  max = input<string>('');
  placeholder = input<string>('dd/mm/aaaa');
  permitirLimpar = input<boolean>(true);
  incluirHorario = input<boolean>(false);

  readonly meses = MESES_NOMES;
  readonly diasSemana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  readonly horasLista = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  readonly minutosLista = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

  private hojeData = new Date();
  private hojeIso = this.formatarIso(
    this.hojeData.getFullYear(),
    this.hojeData.getMonth() + 1,
    this.hojeData.getDate()
  );

  triggerBtn = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');

  valor = signal<string>('');
  aberto = signal(false);
  desabilitado = signal(false);
  mesVisivel = signal<number>(this.hojeData.getMonth());
  anoVisivel = signal<number>(this.hojeData.getFullYear());
  horaSelecionada = signal<string>(String(this.hojeData.getHours()).padStart(2, '0'));
  minutoSelecionado = signal<string>(String(this.hojeData.getMinutes()).padStart(2, '0'));
  popoverPos = signal<{ top: string; left: string }>({ top: '0px', left: '0px' });

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  textoExibido = computed(() => {
    const v = this.valor();
    if (!v) {
      return this.incluirHorario() ? 'dd/mm/aaaa --:--' : this.placeholder();
    }
    const [ano, mes, dia] = v.slice(0, 10).split('-');
    if (!ano || !mes || !dia) {
      return v;
    }
    if (this.incluirHorario()) {
      const horaParte = v.length >= 16 ? v.slice(11, 16) : `${this.horaSelecionada()}:${this.minutoSelecionado()}`;
      return `${dia}/${mes}/${ano} ${horaParte}`;
    }
    return `${dia}/${mes}/${ano}`;
  });

  opcoesAnos = computed(() => {
    const minVal = this.min();
    const maxVal = this.max();
    const anoMin = minVal ? Number(minVal.slice(0, 4)) : 1920;
    const anoMax = maxVal ? Number(maxVal.slice(0, 4)) : this.hojeData.getFullYear() + 10;
    const inicio = Math.min(anoMin, this.anoVisivel());
    const fim = Math.max(anoMax, this.anoVisivel());
    const anos: number[] = [];
    for (let a = fim; a >= inicio; a--) {
      anos.push(a);
    }
    return anos;
  });

  podeMesAnterior = computed(() => {
    const minVal = this.min();
    if (!minVal || minVal.length < 7) return true;
    const minAno = Number(minVal.slice(0, 4));
    const minMes = Number(minVal.slice(5, 7)) - 1;
    return this.anoVisivel() > minAno || (this.anoVisivel() === minAno && this.mesVisivel() > minMes);
  });

  podeProximoMes = computed(() => {
    const maxVal = this.max();
    if (!maxVal || maxVal.length < 7) return true;
    const maxAno = Number(maxVal.slice(0, 4));
    const maxMes = Number(maxVal.slice(5, 7)) - 1;
    return this.anoVisivel() < maxAno || (this.anoVisivel() === maxAno && this.mesVisivel() < maxMes);
  });

  hojeDesabilitado = computed(() => {
    const minVal = this.min();
    const maxVal = this.max();
    if (minVal && this.hojeIso < minVal) return true;
    if (maxVal && this.hojeIso > maxVal) return true;
    return false;
  });

  diasGrade = computed<DiaCalendarioPicker[]>(() => {
    const ano = this.anoVisivel();
    const mes = this.mesVisivel();
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const diasMesAnterior = new Date(ano, mes, 0).getDate();
    const minVal = this.min();
    const maxVal = this.max();
    const selecionadoIso = this.valor().slice(0, 10);

    const celulas: DiaCalendarioPicker[] = [];

    for (let i = primeiroDiaSemana - 1; i >= 0; i--) {
      const dt = new Date(ano, mes - 1, diasMesAnterior - i);
      const iso = this.formatarIso(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
      celulas.push({
        dia: dt.getDate(),
        iso,
        mesAtual: false,
        ehHoje: iso === this.hojeIso,
        selecionado: iso === selecionadoIso,
        desabilitado: Boolean((minVal && iso < minVal) || (maxVal && iso > maxVal)),
      });
    }

    for (let d = 1; d <= diasNoMes; d++) {
      const iso = this.formatarIso(ano, mes + 1, d);
      celulas.push({
        dia: d,
        iso,
        mesAtual: true,
        ehHoje: iso === this.hojeIso,
        selecionado: iso === selecionadoIso,
        desabilitado: Boolean((minVal && iso < minVal) || (maxVal && iso > maxVal)),
      });
    }

    const restante = 42 - celulas.length;
    for (let d = 1; d <= restante; d++) {
      const dt = new Date(ano, mes + 1, d);
      const iso = this.formatarIso(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
      celulas.push({
        dia: dt.getDate(),
        iso,
        mesAtual: false,
        ehHoje: iso === this.hojeIso,
        selecionado: iso === selecionadoIso,
        desabilitado: Boolean((minVal && iso < minVal) || (maxVal && iso > maxVal)),
      });
    }

    return celulas;
  });

  writeValue(val: string | null): void {
    if (!val) {
      this.valor.set('');
      return;
    }
    const str = String(val);
    const dataIso = str.slice(0, 10);
    if (this.incluirHorario()) {
      const hora = str.length >= 13 ? str.slice(11, 13) : this.horaSelecionada();
      const minuto = str.length >= 16 ? str.slice(14, 16) : this.minutoSelecionado();
      this.horaSelecionada.set(hora);
      this.minutoSelecionado.set(minuto);
      this.valor.set(`${dataIso}T${hora}:${minuto}`);
    } else {
      this.valor.set(dataIso);
    }
    this.sincronizarMesAnoVisivel(dataIso);
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.desabilitado.set(isDisabled);
  }

  alternar(): void {
    if (this.desabilitado()) return;
    if (!this.aberto()) {
      this.sincronizarMesAnoVisivel(this.valor() || this.min() || this.hojeIso);
      this.calcularPosicaoPopover();
    }
    this.aberto.update((a) => !a);
  }

  private calcularPosicaoPopover(): void {
    const btn = this.triggerBtn()?.nativeElement;
    if (!btn || typeof window === 'undefined') return;

    const rect = btn.getBoundingClientRect();
    const larguraAlvo = this.incluirHorario() ? 404 : 286;
    const popoverW = Math.min(larguraAlvo, window.innerWidth - 16);
    const popoverH = 345;
    const espacoAbaixo = window.innerHeight - rect.bottom - 8;
    const espacoAcima = rect.top - 8;

    let top: number;
    if (espacoAbaixo >= popoverH || espacoAbaixo >= espacoAcima) {
      top = Math.min(rect.bottom + 6, window.innerHeight - popoverH - 8);
    } else {
      top = Math.max(8, rect.top - popoverH - 6);
    }

    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popoverW - 8));
    this.popoverPos.set({ top: `${Math.round(top)}px`, left: `${Math.round(left)}px` });
  }

  mudarMes(delta: number): void {
    let m = this.mesVisivel() + delta;
    let a = this.anoVisivel();
    if (m < 0) {
      m = 11;
      a -= 1;
    } else if (m > 11) {
      m = 0;
      a += 1;
    }
    this.mesVisivel.set(m);
    this.anoVisivel.set(a);
  }

  aoMudarMesSelect(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(val)) {
      this.mesVisivel.set(val);
    }
  }

  aoMudarAnoSelect(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(val)) {
      this.anoVisivel.set(val);
    }
  }

  selecionarDia(celula: DiaCalendarioPicker): void {
    if (celula.desabilitado) return;
    if (this.incluirHorario()) {
      const combinado = `${celula.iso}T${this.horaSelecionada()}:${this.minutoSelecionado()}`;
      this.valor.set(combinado);
      this.onChange(combinado);
      this.onTouched();
      return;
    }
    this.valor.set(celula.iso);
    this.onChange(celula.iso);
    this.onTouched();
    this.aberto.set(false);
  }

  selecionarHora(hora: string): void {
    this.horaSelecionada.set(hora);
    const dataBase = this.valor().slice(0, 10) || this.hojeIso;
    const combinado = `${dataBase}T${hora}:${this.minutoSelecionado()}`;
    this.valor.set(combinado);
    this.onChange(combinado);
    this.onTouched();
  }

  selecionarMinuto(minuto: string): void {
    this.minutoSelecionado.set(minuto);
    const dataBase = this.valor().slice(0, 10) || this.hojeIso;
    const combinado = `${dataBase}T${this.horaSelecionada()}:${minuto}`;
    this.valor.set(combinado);
    this.onChange(combinado);
    this.onTouched();
  }

  selecionarHoje(): void {
    if (this.hojeDesabilitado()) return;
    if (this.incluirHorario()) {
      const combinado = `${this.hojeIso}T${this.horaSelecionada()}:${this.minutoSelecionado()}`;
      this.valor.set(combinado);
      this.sincronizarMesAnoVisivel(this.hojeIso);
      this.onChange(combinado);
      this.onTouched();
      return;
    }
    this.valor.set(this.hojeIso);
    this.sincronizarMesAnoVisivel(this.hojeIso);
    this.onChange(this.hojeIso);
    this.onTouched();
    this.aberto.set(false);
  }

  fechar(): void {
    this.aberto.set(false);
    this.onTouched();
  }

  limpar(): void {
    this.valor.set('');
    this.onChange('');
    this.onTouched();
    this.aberto.set(false);
  }

  @HostListener('document:click', ['$event'])
  aoClicarFora(event: MouseEvent): void {
    if (!this.aberto()) return;
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.aberto.set(false);
      this.onTouched();
    }
  }

  @HostListener('document:keydown.escape')
  aoPressionarEsc(): void {
    if (this.aberto()) {
      this.aberto.set(false);
    }
  }

  private sincronizarMesAnoVisivel(iso: string): void {
    if (!iso || iso.length < 7) return;
    const ano = Number(iso.slice(0, 4));
    const mes = Number(iso.slice(5, 7)) - 1;
    if (ano && mes >= 0 && mes <= 11) {
      this.anoVisivel.set(ano);
      this.mesVisivel.set(mes);
    }
  }

  private formatarIso(ano: number, mes: number, dia: number): string {
    return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  }
}
