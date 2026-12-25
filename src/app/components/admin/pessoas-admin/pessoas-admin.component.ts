import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MembroEquipeDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
    selector: 'app-pessoas-admin',
    imports: [CommonModule, ReactiveFormsModule, ConfirmModalComponent, AdminPageHeaderComponent],
    templateUrl: './pessoas-admin.component.html'
})
export class PessoasAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  pessoas = signal<MembroEquipeDto[]>([]);
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<MembroEquipeDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required]],
    cargo: ['', [Validators.required]],
    departamento: ['', [Validators.required]],
    fotoUrl: ['assets/img/equipe/pastor-presidente.jpg', [Validators.required]],
    descricao: ['', [Validators.required]],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.adminService.listarMembrosEquipe().subscribe({
      next: (lista) => this.pessoas.set(lista),
    });
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.form.reset({
      nome: '',
      cargo: '',
      departamento: '',
      fotoUrl: 'assets/img/equipe/pastor-presidente.jpg',
      descricao: '',
      ordem: 1,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(p: MembroEquipeDto): void {
    this.editandoId.set(p.id);
    this.form.patchValue(p);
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
      ? this.adminService.atualizarMembroEquipe(this.editandoId()!, payload)
      : this.adminService.criarMembroEquipe(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Pessoa salva com sucesso!');
      },
      error: () => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', 'Erro ao salvar cadastro.');
      },
    });
  }

  solicitarExclusao(p: MembroEquipeDto): void {
    this.itemParaExcluir.set(p);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerMembroEquipe(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.mostrarFeedback('sucesso', 'Cadastro removido.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao remover cadastro.');
      },
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
