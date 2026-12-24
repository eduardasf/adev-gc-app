import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MODULOS_PERMISSAO, UsuarioAdminDto } from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-usuarios-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuarios-admin.component.html',
})
export class UsuariosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  usuarios = signal<UsuarioAdminDto[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  erro = signal<string | null>(null);
  permissoesSelecionadas = signal<string[]>(['eventos', 'informacoes', 'ministerios', 'redes-sociais']);

  readonly modulos = MODULOS_PERMISSAO;

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    senha: ['', [Validators.minLength(6)]],
    perfil: [2 as 1 | 2, [Validators.required]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.adminService.listarUsuarios().subscribe({
      next: (lista) => this.usuarios.set(lista),
    });
  }

  alternarPermissao(chave: string): void {
    this.permissoesSelecionadas.update((atuais) =>
      atuais.includes(chave) ? atuais.filter((p) => p !== chave) : [...atuais, chave]
    );
  }

  editar(u: UsuarioAdminDto): void {
    this.editandoId.set(u.id);
    this.erro.set(null);
    this.form.patchValue({
      nome: u.nome,
      email: u.email,
      senha: '',
      perfil: u.perfil === 'Administrador' ? 1 : 2,
    });
    this.permissoesSelecionadas.set([...u.permissoes]);
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.erro.set(null);
    this.form.reset({
      nome: '',
      email: '',
      senha: '',
      perfil: 2,
    });
    this.permissoesSelecionadas.set(['eventos', 'informacoes', 'ministerios', 'redes-sociais']);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    if (!this.editandoId() && (!v.senha || v.senha.length < 6)) {
      this.erro.set('Informe uma senha com no mínimo 6 caracteres para o novo usuário.');
      return;
    }

    this.salvando.set(true);
    this.erro.set(null);

    const perfilNum = Number(v.perfil) as 1 | 2;
    const req$ = this.editandoId()
      ? this.adminService.atualizarUsuario(this.editandoId()!, {
          nome: v.nome,
          email: v.email,
          perfil: perfilNum,
          permissoes: this.permissoesSelecionadas(),
        })
      : this.adminService.criarUsuario({
          nome: v.nome,
          email: v.email,
          senha: v.senha,
          perfil: perfilNum,
          permissoes: this.permissoesSelecionadas(),
        });

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.cancelar();
        this.carregar();
      },
      error: (err) => {
        this.salvando.set(false);
        this.erro.set(err.error?.mensagem ?? 'Erro ao salvar usuário.');
      },
    });
  }

  alternarStatus(u: UsuarioAdminDto): void {
    this.erro.set(null);
    this.adminService.alternarStatusUsuario(u.id).subscribe({
      next: () => this.carregar(),
      error: (err) => this.erro.set(err.error?.mensagem ?? 'Não foi possível alterar o status.'),
    });
  }
}
