import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaMinisterio, MinisterioDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
    selector: 'app-ministerios-admin',
    imports: [CommonModule, ReactiveFormsModule, ConfirmModalComponent, AdevSelectComponent, AdminPageHeaderComponent],
    templateUrl: './ministerios-admin.component.html'
})
export class MinisteriosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  ministerios = signal<MinisterioDto[]>([]);
  filtro = signal<'todos' | 1 | 2>('todos');
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<MinisterioDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  ministeriosFiltrados = computed(() => {
    const f = this.filtro();
    const lista = this.ministerios();
    return f === 'todos' ? lista : lista.filter((m) => m.categoria === f);
  });

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required]],
    categoria: [1 as CategoriaMinisterio, [Validators.required]],
    categoriaBadge: ['', [Validators.required]],
    icone: ['fa-solid fa-hands-praying', [Validators.required]],
    encontros: ['', [Validators.maxLength(200)]],
    descricao: ['', [Validators.required]],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.adminService.listarMinisterios().subscribe({
      next: (lista) => this.ministerios.set(lista),
    });
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.form.reset({
      nome: '',
      categoria: 1,
      categoriaBadge: '',
      icone: 'fa-solid fa-hands-praying',
      encontros: '',
      descricao: '',
      ordem: 1,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(m: MinisterioDto): void {
    this.editandoId.set(m.id);
    this.form.patchValue({
      nome: m.nome,
      categoria: m.categoria,
      categoriaBadge: m.categoriaBadge,
      icone: m.icone,
      encontros: m.encontros,
      descricao: m.descricao,
      ordem: m.ordem,
      ativo: m.ativo,
    });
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
    const raw = this.form.getRawValue();
    const atual = this.editandoId()
      ? this.ministerios().find((m) => m.id === this.editandoId())
      : undefined;
    const payload = {
      nome: raw.nome,
      categoria: Number(raw.categoria) as CategoriaMinisterio,
      categoriaBadge: raw.categoriaBadge,
      icone: raw.icone,
      encontros: raw.encontros,
      lider: atual?.lider ?? '',
      descricao: raw.descricao,
      ordem: raw.ordem,
      ativo: raw.ativo,
    };

    const req$ = this.editandoId()
      ? this.adminService.atualizarMinisterio(this.editandoId()!, payload)
      : this.adminService.criarMinisterio(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Ministério salvo e atualizado no site público!');
      },
      error: () => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível salvar o ministério.');
      },
    });
  }

  solicitarExclusao(m: MinisterioDto): void {
    this.itemParaExcluir.set(m);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerMinisterio(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.mostrarFeedback('sucesso', 'Ministério removido.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao remover ministério.');
      },
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
