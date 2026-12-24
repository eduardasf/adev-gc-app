import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MembroEquipeDto } from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-pessoas-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pessoas-admin.component.html',
})
export class PessoasAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  pessoas = signal<MembroEquipeDto[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);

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

  editar(p: MembroEquipeDto): void {
    this.editandoId.set(p.id);
    this.form.patchValue(p);
  }

  cancelar(): void {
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
        this.cancelar();
        this.carregar();
      },
      error: () => this.salvando.set(false),
    });
  }

  remover(id: string): void {
    this.adminService.removerMembroEquipe(id).subscribe({
      next: () => {
        if (this.editandoId() === id) this.cancelar();
        this.carregar();
      },
    });
  }
}
