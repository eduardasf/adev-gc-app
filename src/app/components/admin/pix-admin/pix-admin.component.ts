import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InformacaoIgrejaDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
  selector: 'app-pix-admin',
  imports: [ReactiveFormsModule, AdevSelectComponent, AdminPageHeaderComponent],
  templateUrl: './pix-admin.component.html',
})
export class PixAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  private infoAtual = signal<InformacaoIgrejaDto | null>(null);
  carregando = signal(true);
  salvando = signal(false);
  modalSenhaAberto = signal(false);
  mostrarSenha = signal(false);
  erroSenha = signal<string | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  form = this.fb.nonNullable.group({
    pixChave: ['', [Validators.required, Validators.maxLength(200)]],
    pixTipoChave: ['', [Validators.required, Validators.maxLength(60)]],
    pixBanco: ['', [Validators.required, Validators.maxLength(100)]],
    pixAgencia: ['', [Validators.required, Validators.maxLength(30)]],
    pixConta: ['', [Validators.required, Validators.maxLength(30)]],
    pixTitular: ['', [Validators.required, Validators.maxLength(200)]],
  });

  senhaForm = this.fb.nonNullable.group({
    senhaConfirmacao: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.adminService.obterInformacoes().subscribe({
      next: (info) => {
        this.infoAtual.set(info);
        this.form.patchValue({
          pixChave: info.pixChave,
          pixTipoChave: info.pixTipoChave,
          pixBanco: info.pixBanco,
          pixAgencia: info.pixAgencia,
          pixConta: info.pixConta,
          pixTitular: info.pixTitular,
        });
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  solicitarConfirmacao(): void {
    if (!this.infoAtual()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.erroSenha.set(null);
    this.mostrarSenha.set(false);
    this.senhaForm.reset({ senhaConfirmacao: '' });
    this.modalSenhaAberto.set(true);
  }

  fecharModalSenha(): void {
    this.modalSenhaAberto.set(false);
    this.erroSenha.set(null);
    this.senhaForm.reset({ senhaConfirmacao: '' });
  }

  alternarMostrarSenha(): void {
    this.mostrarSenha.update((v) => !v);
  }

  confirmarSalvamento(): void {
    const base = this.infoAtual();
    if (!base) {
      return;
    }

    if (this.senhaForm.invalid) {
      this.senhaForm.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.erroSenha.set(null);
    this.feedback.set(null);

    const v = this.form.getRawValue();
    const { senhaConfirmacao } = this.senhaForm.getRawValue();

    this.adminService
      .atualizarInformacoes({
        localizacaoNome: base.localizacaoNome,
        localizacaoCidade: base.localizacaoCidade,
        mapsUrl: base.mapsUrl,
        whatsappNumero: base.whatsappNumero,
        whatsappFormatado: base.whatsappFormatado,
        whatsappMensagemOracao: base.whatsappMensagemOracao,
        telefoneFixo: base.telefoneFixo,
        telefoneFixoFormatado: base.telefoneFixoFormatado,
        sobreTitulo: base.sobreTitulo,
        sobreSubtitulo: base.sobreSubtitulo,
        sobreHistoriaTitulo: base.sobreHistoriaTitulo,
        sobreConteudo: base.sobreConteudo,
        pixChave: v.pixChave,
        pixTipoChave: v.pixTipoChave,
        pixBanco: v.pixBanco,
        pixAgencia: v.pixAgencia,
        pixConta: v.pixConta,
        pixTitular: v.pixTitular,
        senhaConfirmacao,
        secao: 'pix',
        publicar: true,
      })
      .subscribe({
        next: (atualizado) => {
          this.infoAtual.set(atualizado);
          this.salvando.set(false);
          this.fecharModalSenha();
          this.feedback.set({
            tipo: 'sucesso',
            texto: 'Dados do Pix e conta bancária atualizados com sucesso!',
          });
        },
        error: (err) => {
          this.salvando.set(false);
          this.erroSenha.set(
            err?.error?.mensagem || 'Não foi possível confirmar sua senha. Tente novamente.'
          );
        },
      });
  }
}
