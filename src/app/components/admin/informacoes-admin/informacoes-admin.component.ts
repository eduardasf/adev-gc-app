import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';
import { OpcoesService } from '../../../services/opcoes.service';
import { AdevSelectComponent } from '../../../shared/adev-select/adev-select.component';
import { formatarTelefone, paraNumeroComDdi55 } from '../../../shared/utils/telefone.utils';

@Component({
    selector: 'app-informacoes-admin',
    imports: [CommonModule, ReactiveFormsModule, AdevSelectComponent],
    templateUrl: './informacoes-admin.component.html'
})
export class InformacoesAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  carregando = signal(true);
  salvando = signal(false);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  form = this.fb.nonNullable.group({
    localizacaoNome: ['', [Validators.required]],
    localizacaoCidade: ['', [Validators.required]],
    mapsUrl: ['', [Validators.required]],
    whatsapp: ['', [Validators.required]],
    whatsappMensagemOracao: ['', [Validators.required]],
    telefoneFixo: ['', [Validators.required]],
    sobreTitulo: ['', [Validators.required]],
    sobreSubtitulo: ['', [Validators.required]],
    sobreHistoriaTitulo: ['', [Validators.required]],
    sobreConteudo: ['', [Validators.required]],
    pixChave: ['', [Validators.required]],
    pixTipoChave: ['', [Validators.required]],
    pixBanco: ['', [Validators.required]],
    pixAgencia: ['', [Validators.required]],
    pixConta: ['', [Validators.required]],
    pixTitular: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.adminService.obterInformacoes().subscribe({
      next: (info) => {
        this.form.patchValue({
          ...info,
          whatsapp: formatarTelefone(info.whatsappFormatado || info.whatsappNumero),
          telefoneFixo: formatarTelefone(info.telefoneFixoFormatado || info.telefoneFixo),
        });
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  aplicarMascara(campo: 'whatsapp' | 'telefoneFixo', event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatado = formatarTelefone(input.value);
    this.form.controls[campo].setValue(formatado, { emitEvent: false });
    input.value = formatado;
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.feedback.set(null);

    const v = this.form.getRawValue();
    const whatsappFormatado = formatarTelefone(v.whatsapp);
    const telefoneFixoFormatado = formatarTelefone(v.telefoneFixo);

    this.adminService
      .atualizarInformacoes({
        localizacaoNome: v.localizacaoNome,
        localizacaoCidade: v.localizacaoCidade,
        mapsUrl: v.mapsUrl,
        whatsappNumero: paraNumeroComDdi55(v.whatsapp),
        whatsappFormatado,
        whatsappMensagemOracao: v.whatsappMensagemOracao,
        telefoneFixo: paraNumeroComDdi55(v.telefoneFixo),
        telefoneFixoFormatado,
        sobreTitulo: v.sobreTitulo,
        sobreSubtitulo: v.sobreSubtitulo,
        sobreHistoriaTitulo: v.sobreHistoriaTitulo,
        sobreConteudo: v.sobreConteudo,
        pixChave: v.pixChave,
        pixTipoChave: v.pixTipoChave,
        pixBanco: v.pixBanco,
        pixAgencia: v.pixAgencia,
        pixConta: v.pixConta,
        pixTitular: v.pixTitular,
      })
      .subscribe({
        next: () => {
          this.salvando.set(false);
          this.feedback.set({
            tipo: 'sucesso',
            texto: 'Informações atualizadas e refletidas automaticamente no site público!',
          });
        },
        error: () => {
          this.salvando.set(false);
          this.feedback.set({
            tipo: 'erro',
            texto: 'Não foi possível salvar as informações. Verifique os campos.',
          });
        },
      });
  }
}
