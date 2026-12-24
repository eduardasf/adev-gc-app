import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-alterar-senha',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './alterar-senha.component.html',
})
export class AlterarSenhaComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  salvando = signal(false);
  sucesso = signal<string | null>(null);
  erro = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    senhaAtual: ['', [Validators.required]],
    novaSenha: ['', [Validators.required, Validators.minLength(6)]],
    confirmacaoNovaSenha: ['', [Validators.required]],
  });

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    if (v.novaSenha !== v.confirmacaoNovaSenha) {
      this.erro.set('A confirmação da nova senha não confere.');
      return;
    }

    this.salvando.set(true);
    this.sucesso.set(null);
    this.erro.set(null);

    this.authService.alterarSenha(v).subscribe({
      next: (res) => {
        this.salvando.set(false);
        this.sucesso.set(res.mensagem);
        this.form.reset();
      },
      error: (err) => {
        this.salvando.set(false);
        this.erro.set(err.error?.mensagem ?? 'Não foi possível alterar a senha.');
      },
    });
  }
}
