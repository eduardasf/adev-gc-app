import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    @if (aberto()) {
      <div class="admin-modal-backdrop" (click)="cancelar.emit()">
        <div class="admin-modal" style="max-width: 440px;" (click)="$event.stopPropagation()">
          <div class="admin-modal-header">
            <div class="d-flex align-items-center gap-3">
              <div class="admin-icon-circle" style="background: rgba(220, 53, 69, 0.12); color: #dc3545;">
                <i class="fa-solid fa-triangle-exclamation"></i>
              </div>
              <div>
                <span class="admin-page-eyebrow no-bar" style="color: #dc3545;">CONFIRMAÇÃO</span>
                <h3 class="h5 fw-bold mb-0 font-poppins mt-1">{{ titulo() }}</h3>
              </div>
            </div>
            <button type="button" class="btn-close" (click)="cancelar.emit()" aria-label="Fechar"></button>
          </div>

          <div class="admin-modal-body">
            <p class="text-muted mb-4">{{ mensagem() }}</p>
            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="admin-btn-outline" (click)="cancelar.emit()">Cancelar</button>
              <button type="button" class="btn btn-danger rounded-pill px-4 fw-semibold font-poppins" (click)="confirmar.emit()">
                <i class="fa-solid fa-trash me-1"></i> {{ textoConfirmar() }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmModalComponent {
  aberto = input<boolean>(false);
  titulo = input<string>('Confirmar exclusão');
  mensagem = input<string>('Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.');
  textoConfirmar = input<string>('Excluir');

  confirmar = output<void>();
  cancelar = output<void>();
}
