import { Component, computed, inject, input, output } from '@angular/core';
import { OpcoesService } from '@services/opcoes.service';

@Component({
  selector: 'app-admin-page-header',
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <span class="admin-page-eyebrow">{{ eyebrow() }}</span>
        <h1 class="admin-page-title">{{ tituloExibido() }}</h1>
        @if (subtitulo()) {
          <p class="admin-page-subtitle">{{ subtitulo() }}</p>
        }
      </div>

      @if (textoBotao()) {
        <button type="button" class="btn-yellow-solid" (click)="acaoBotao.emit()">
          <i [class]="iconeBotao()"></i>
          <span>{{ textoBotao() }}</span>
        </button>
      }
    </div>
  `,
})
export class AdminPageHeaderComponent {
  private opcoesService = inject(OpcoesService);

  eyebrow = input.required<string>();
  titulo = input<string>('');
  modulo = input<string>('');
  subtitulo = input<string>('');
  textoBotao = input<string>('');
  iconeBotao = input<string>('fa-solid fa-plus');

  acaoBotao = output<void>();

  tituloExibido = computed(() => {
    const mod = this.modulo();
    if (!mod) {
      return this.titulo();
    }
    return this.opcoesService.obterLabelModulo(mod, this.titulo());
  });
}
