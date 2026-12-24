import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-informacoes-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './informacoes-admin.component.html',
})
export class InformacoesAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  salvando = signal(false);
  mensagem = signal<string | null>(null);
  erro = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    localizacaoNome: ['', [Validators.required]],
    localizacaoCidade: ['', [Validators.required]],
    mapsUrl: ['', [Validators.required]],
    whatsappNumero: ['', [Validators.required]],
    whatsappFormatado: ['', [Validators.required]],
    whatsappMensagemOracao: ['', [Validators.required]],
    telefoneFixo: ['', [Validators.required]],
    telefoneFixoFormatado: ['', [Validators.required]],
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
      next: (info) => this.form.patchValue(info),
    });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.mensagem.set(null);
    this.erro.set(null);

    this.adminService.atualizarInformacoes(this.form.getRawValue()).subscribe({
      next: () => {
        this.salvando.set(false);
        this.mensagem.set('Informações atualizadas com sucesso e refletidas no site público!');
      },
      error: () => {
        this.salvando.set(false);
        this.erro.set('Não foi possível salvar as informações.');
      },
    });
  }
}
