import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InformacaoIgrejaDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { formatarTelefone, paraNumeroComDdi55 } from '@shared/utils/telefone.utils';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';

type SecaoInformacoes = 'contatos' | 'sobre';
type AcaoSecundaria = { tipo: 'descartar' | 'restaurar'; secao: SecaoInformacoes };

@Component({
  selector: 'app-informacoes-admin',
  imports: [ReactiveFormsModule, AdminPageHeaderComponent, ConfirmModalComponent],
  templateUrl: './informacoes-admin.component.html',
})
export class InformacoesAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  private infoAtual = signal<InformacaoIgrejaDto | null>(null);
  carregando = signal(true);
  salvando = signal(false);
  secaoPendente = signal<SecaoInformacoes | null>(null);
  acaoSecundariaPendente = signal<AcaoSecundaria | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  temRascunhoContatos = computed(() => !!this.infoAtual()?.temRascunhoContatos);
  temRascunhoSobre = computed(() => !!this.infoAtual()?.temRascunhoSobre);
  temAnteriorContatos = computed(() => !!this.infoAtual()?.temAnteriorContatos);
  temAnteriorSobre = computed(() => !!this.infoAtual()?.temAnteriorSobre);

  contatosForm = this.fb.nonNullable.group({
    localizacaoNome: ['', [Validators.required, Validators.maxLength(200)]],
    localizacaoCidade: ['', [Validators.required, Validators.maxLength(150)]],
    mapsUrl: ['', [Validators.required, Validators.maxLength(500)]],
    whatsapp: ['', [Validators.required, Validators.maxLength(25)]],
    whatsappMensagemOracao: ['', [Validators.required, Validators.maxLength(500)]],
    telefoneFixo: ['', [Validators.required, Validators.maxLength(25)]],
  });

  sobreForm = this.fb.nonNullable.group({
    sobreTitulo: ['', [Validators.required, Validators.maxLength(250)]],
    sobreSubtitulo: ['', [Validators.required, Validators.maxLength(400)]],
    sobreHistoriaTitulo: ['', [Validators.required, Validators.maxLength(250)]],
    sobreConteudo: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  ngOnInit(): void {
    this.adminService.obterInformacoes().subscribe({
      next: (info) => {
        this.infoAtual.set(info);
        this.preencherFormularios(info);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  private preencherFormularios(info: InformacaoIgrejaDto): void {
    this.contatosForm.patchValue({
      localizacaoNome: info.localizacaoNome,
      localizacaoCidade: info.localizacaoCidade,
      mapsUrl: info.mapsUrl,
      whatsapp: formatarTelefone(info.whatsappFormatado || info.whatsappNumero),
      whatsappMensagemOracao: info.whatsappMensagemOracao,
      telefoneFixo: formatarTelefone(info.telefoneFixoFormatado || info.telefoneFixo),
    });

    this.sobreForm.patchValue({
      sobreTitulo: info.sobreTitulo,
      sobreSubtitulo: info.sobreSubtitulo,
      sobreHistoriaTitulo: info.sobreHistoriaTitulo,
      sobreConteudo: info.sobreConteudo,
    });
  }

  aplicarMascara(campo: 'whatsapp' | 'telefoneFixo', event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatado = formatarTelefone(input.value);
    this.contatosForm.controls[campo].setValue(formatado, { emitEvent: false });
    input.value = formatado;
  }

  solicitarConfirmacao(secao: SecaoInformacoes): void {
    if (!this.infoAtual()) {
      return;
    }

    const formulario = secao === 'contatos' ? this.contatosForm : this.sobreForm;
    if (formulario.invalid) {
      formulario.markAllAsTouched();
      return;
    }

    this.secaoPendente.set(secao);
  }

  fecharModalConfirmacao(): void {
    this.secaoPendente.set(null);
  }

  solicitarAcaoSecundaria(tipo: 'descartar' | 'restaurar', secao: SecaoInformacoes): void {
    this.acaoSecundariaPendente.set({ tipo, secao });
  }

  cancelarAcaoSecundaria(): void {
    this.acaoSecundariaPendente.set(null);
  }

  confirmarAcaoSecundaria(): void {
    const acao = this.acaoSecundariaPendente();
    if (!acao) {
      return;
    }

    this.salvando.set(true);
    this.feedback.set(null);

    const req$ =
      acao.tipo === 'descartar'
        ? this.adminService.descartarRascunhoInformacoes(acao.secao)
        : this.adminService.restaurarAnteriorInformacoes(acao.secao);

    req$.subscribe({
      next: (atualizado) => {
        this.infoAtual.set(atualizado);
        this.preencherFormularios(atualizado);
        this.salvando.set(false);
        this.acaoSecundariaPendente.set(null);
        const nomeSecao = acao.secao === 'contatos' ? 'Contatos e Localização' : 'Seção Sobre';
        this.feedback.set({
          tipo: 'sucesso',
          texto:
            acao.tipo === 'descartar'
              ? `Rascunho de ${nomeSecao} descartado. Os campos voltaram para a versão publicada.`
              : `Versão anterior de ${nomeSecao} restaurada e publicada no site!`,
        });
      },
      error: (err) => {
        this.salvando.set(false);
        this.acaoSecundariaPendente.set(null);
        this.feedback.set({
          tipo: 'erro',
          texto: err?.error?.mensagem || 'Não foi possível concluir a operação.',
        });
      },
    });
  }

  mensagemConfirmacaoSecundaria(): string {
    const acao = this.acaoSecundariaPendente();
    if (!acao) {
      return '';
    }
    const nomeSecao = acao.secao === 'contatos' ? 'Contatos e Localização' : 'Seção Sobre';
    return acao.tipo === 'descartar'
      ? `Deseja descartar o rascunho de ${nomeSecao} e voltar para o que está publicado atualmente no site?`
      : `Deseja restaurar e publicar imediatamente a versão anterior de ${nomeSecao} no site público?`;
  }

  confirmarSalvamento(publicar: boolean): void {
    const base = this.infoAtual();
    const secao = this.secaoPendente();
    if (!base || !secao) {
      return;
    }

    this.salvando.set(true);
    this.feedback.set(null);

    const contatos = this.contatosForm.getRawValue();
    const sobre = this.sobreForm.getRawValue();

    const payload =
      secao === 'contatos'
        ? {
            ...base,
            localizacaoNome: contatos.localizacaoNome,
            localizacaoCidade: contatos.localizacaoCidade,
            mapsUrl: contatos.mapsUrl,
            whatsappNumero: paraNumeroComDdi55(contatos.whatsapp),
            whatsappFormatado: formatarTelefone(contatos.whatsapp),
            whatsappMensagemOracao: contatos.whatsappMensagemOracao,
            telefoneFixo: paraNumeroComDdi55(contatos.telefoneFixo),
            telefoneFixoFormatado: formatarTelefone(contatos.telefoneFixo),
            secao,
            publicar,
          }
        : {
            ...base,
            sobreTitulo: sobre.sobreTitulo,
            sobreSubtitulo: sobre.sobreSubtitulo,
            sobreHistoriaTitulo: sobre.sobreHistoriaTitulo,
            sobreConteudo: sobre.sobreConteudo,
            secao,
            publicar,
          };

    this.adminService.atualizarInformacoes(payload).subscribe({
      next: (atualizado) => {
        this.infoAtual.set(atualizado);
        this.preencherFormularios(atualizado);
        this.salvando.set(false);
        this.fecharModalConfirmacao();

        const nomeSecao = secao === 'contatos' ? 'Contatos e Localização' : 'Seção Sobre';
        this.feedback.set({
          tipo: 'sucesso',
          texto: publicar
            ? `${nomeSecao} publicados e atualizados no site público!`
            : `${nomeSecao} salvos como rascunho. O site público ainda não foi alterado.`,
        });
      },
      error: () => {
        this.salvando.set(false);
        this.fecharModalConfirmacao();
        this.feedback.set({
          tipo: 'erro',
          texto: 'Não foi possível salvar as informações. Verifique os campos.',
        });
      },
    });
  }
}
