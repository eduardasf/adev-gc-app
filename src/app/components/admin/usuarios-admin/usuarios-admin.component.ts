import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsuarioAdminDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { AuthService } from '@services/auth.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
    selector: 'app-usuarios-admin',
    imports: [CommonModule, ReactiveFormsModule, AdevSelectComponent, AdminPageHeaderComponent],
    templateUrl: './usuarios-admin.component.html'
})
export class UsuariosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  usuarios = signal<UsuarioAdminDto[]>([]);
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  private emailEmEdicao = signal<string | null>(null);
  salvando = signal(false);
  mostrarSenha = signal(false);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);
  erroModal = signal<string | null>(null);
  permissoesSelecionadas = signal<string[]>(['eventos', 'informacoes', 'ministerios', 'redes-sociais']);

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

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.erroModal.set(null);
    this.mostrarSenha.set(false);
    this.form.reset({
      nome: '',
      email: '',
      senha: '',
      perfil: 2,
    });
    this.permissoesSelecionadas.set(['eventos', 'informacoes', 'ministerios', 'redes-sociais']);
    this.modalAberto.set(true);
  }

  editar(u: UsuarioAdminDto): void {
    this.editandoId.set(u.id);
    this.emailEmEdicao.set(u.email);
    this.erroModal.set(null);
    this.form.patchValue({
      nome: u.nome,
      email: u.email,
      senha: '',
      perfil: u.perfil === 'Administrador' ? 1 : 2,
    });
    this.permissoesSelecionadas.set([...u.permissoes]);
    this.modalAberto.set(true);
  }

  fecharModal(): void {
    this.modalAberto.set(false);
    this.editandoId.set(null);
    this.erroModal.set(null);
    this.mostrarSenha.set(false);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    if (!this.editandoId() && (!v.senha || v.senha.length < 6)) {
      this.erroModal.set('Informe uma senha com no mínimo 6 caracteres para o novo usuário.');
      return;
    }

    this.salvando.set(true);
    this.erroModal.set(null);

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
      next: (usuarioSalvo) => {
        if (
          this.editandoId() &&
          this.emailEmEdicao()?.toLowerCase() === this.authService.usuarioLogado()?.email.toLowerCase()
        ) {
          this.authService.atualizarDadosSessao({
            nome: usuarioSalvo.nome,
            email: usuarioSalvo.email,
            perfil: usuarioSalvo.perfil,
            permissoes: usuarioSalvo.permissoes,
          });
        }

        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Usuário salvo com sucesso.');
      },
      error: (err) => {
        this.salvando.set(false);
        this.erroModal.set(err.error?.mensagem ?? 'Erro ao salvar usuário.');
      },
    });
  }

  alternarStatus(u: UsuarioAdminDto): void {
    this.adminService.alternarStatusUsuario(u.id).subscribe({
      next: () => {
        this.carregar();
        this.mostrarFeedback('sucesso', `Usuário ${u.ativo ? 'desativado' : 'ativado'} com sucesso.`);
      },
      error: (err) => this.mostrarFeedback('erro', err.error?.mensagem ?? 'Não foi possível alterar o status.'),
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
