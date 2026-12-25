import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RedeSocialDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
    selector: 'app-redes-sociais-admin',
    imports: [CommonModule, ReactiveFormsModule, ConfirmModalComponent, AdevSelectComponent, AdminPageHeaderComponent],
    templateUrl: './redes-sociais-admin.component.html'
})
export class RedesSociaisAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  redes = signal<RedeSocialDto[]>([]);
  carregando = signal(true);
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<RedeSocialDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(80)]],
    url: ['', [Validators.required, Validators.maxLength(500)]],
    icone: ['fa-brands fa-instagram', [Validators.required, Validators.maxLength(100)]],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.adminService.listarRedesSociais().subscribe({
      next: (lista) => {
        this.redes.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.form.reset({
      nome: '',
      url: '',
      icone: 'fa-brands fa-instagram',
      ordem: 1,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(rede: RedeSocialDto): void {
    this.editandoId.set(rede.id);
    this.form.patchValue(rede);
    this.modalAberto.set(true);
  }

  fecharModal(): void {
    this.modalAberto.set(false);
    this.editandoId.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    const payload = this.form.getRawValue();
    const req$ = this.editandoId()
      ? this.adminService.atualizarRedeSocial(this.editandoId()!, payload)
      : this.adminService.criarRedeSocial(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Rede social salva com sucesso!');
      },
      error: () => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', 'Erro ao salvar rede social.');
      },
    });
  }

  solicitarExclusao(rede: RedeSocialDto): void {
    this.itemParaExcluir.set(rede);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerRedeSocial(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.mostrarFeedback('sucesso', 'Rede social removida.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao remover rede social.');
      },
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
