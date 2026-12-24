import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RedeSocialDto } from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-redes-sociais-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './redes-sociais-admin.component.html',
})
export class RedesSociaisAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  redes = signal<RedeSocialDto[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);

  readonly iconesSugeridos = [
    { nome: 'Instagram', classe: 'fa-brands fa-instagram' },
    { nome: 'YouTube', classe: 'fa-brands fa-youtube' },
    { nome: 'Facebook', classe: 'fa-brands fa-facebook-f' },
    { nome: 'TikTok', classe: 'fa-brands fa-tiktok' },
    { nome: 'Spotify', classe: 'fa-brands fa-spotify' },
    { nome: 'Site / Link', classe: 'fa-solid fa-globe' },
  ];

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(80)]],
    url: ['', [Validators.required, Validators.maxLength(500)]],
    icone: ['fa-brands fa-instagram', [Validators.required, Validators.maxLength(100)]],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.adminService.listarRedesSociais().subscribe({
      next: (lista) => this.redes.set(lista),
    });
  }

  editar(rede: RedeSocialDto): void {
    this.editandoId.set(rede.id);
    this.form.patchValue(rede);
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({
      nome: '',
      url: '',
      icone: 'fa-brands fa-instagram',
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
      ? this.adminService.atualizarRedeSocial(this.editandoId()!, payload)
      : this.adminService.criarRedeSocial(payload);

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
    this.adminService.removerRedeSocial(id).subscribe({
      next: () => {
        if (this.editandoId() === id) this.cancelar();
        this.carregar();
      },
    });
  }
}
