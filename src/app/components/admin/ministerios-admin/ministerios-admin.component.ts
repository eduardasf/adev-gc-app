import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriaMinisterio, MinisterioDto } from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-ministerios-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ministerios-admin.component.html',
})
export class MinisteriosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  ministerios = signal<MinisterioDto[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required]],
    categoria: [1 as CategoriaMinisterio, [Validators.required]],
    categoriaBadge: ['', [Validators.required]],
    icone: ['fa-solid fa-hands-praying', [Validators.required]],
    encontros: ['', [Validators.required]],
    lider: ['', [Validators.required]],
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

  editar(m: MinisterioDto): void {
    this.editandoId.set(m.id);
    this.form.patchValue(m);
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({
      nome: '',
      categoria: 1,
      categoriaBadge: '',
      icone: 'fa-solid fa-hands-praying',
      encontros: '',
      lider: '',
      descricao: '',
      ordem: 1,
      ativo: true,
    });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    const raw = this.form.getRawValue();
    const payload = { ...raw, categoria: Number(raw.categoria) as CategoriaMinisterio };

    const req$ = this.editandoId()
      ? this.adminService.atualizarMinisterio(this.editandoId()!, payload)
      : this.adminService.criarMinisterio(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.cancelar();
        this.carregar();
      },
      error: () => this.salvando.set(false),
    });
  }

  remover(id: string): void {
    this.adminService.removerMinisterio(id).subscribe({
      next: () => {
        if (this.editandoId() === id) this.cancelar();
        this.carregar();
      },
    });
  }
}
