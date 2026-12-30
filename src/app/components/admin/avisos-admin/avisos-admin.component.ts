import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AvisoDto, EventoDto, SalvarAvisoRequest } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { SitePublicoService } from '@services/site-publico.service';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-avisos-admin',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    AdminPageHeaderComponent,
    AdevDatePickerComponent,
    ConfirmModalComponent,
  ],
  templateUrl: './avisos-admin.component.html',
})
export class AvisosAdminComponent implements OnInit, OnDestroy {
  private adminService = inject(AdminService);
  private sitePublicoService = inject(SitePublicoService);
  private fb = inject(FormBuilder);

  avisos = signal<AvisoDto[]>([]);
  eventosNosAvisos = signal<EventoDto[]>([]);
  carregando = signal(true);
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<AvisoDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  private agoraMs = signal(Date.now());
  private relogioTimer: ReturnType<typeof setInterval> | null = null;

  totalVisiveisAgora = computed(() => {
    const avisosAtivos = this.avisos().filter((a) => this.estaVisivelAgora(a)).length;
    const eventosAtivos = this.eventosNosAvisos().length;
    return avisosAtivos + eventosAtivos;
  });

  form = this.fb.nonNullable.group({
    badge: ['Aviso Importante', [Validators.maxLength(60)]],
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    mensagem: ['', [Validators.maxLength(600)]],
    botaoTexto: ['', [Validators.maxLength(60)]],
    botaoLink: ['', [Validators.maxLength(500)]],
    iniciaEm: [''],
    expiraEm: [''],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();

    if (typeof window !== 'undefined') {
      this.relogioTimer = setInterval(() => this.agoraMs.set(Date.now()), 10000);
    }
  }

  ngOnDestroy(): void {
    if (this.relogioTimer) {
      clearInterval(this.relogioTimer);
      this.relogioTimer = null;
    }
  }

  carregar(): void {
    this.carregando.set(true);
    this.adminService.listarAvisos().subscribe({
      next: (lista) => {
        this.avisos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível carregar os avisos.');
      },
    });

    this.adminService.listarEventos().subscribe({
      next: (eventos) => {
        this.eventosNosAvisos.set(
          eventos.filter(
            (e) => e.tipo === 2 && e.ativo && e.exibirNosAvisos && !this.eventoDataPassou(e.dataEvento)
          )
        );
      },
      error: () => {
        // Opcional: caso o usuário não tenha permissão de leitura em eventos
      },
    });
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    const proximaOrdem = this.avisos().length + 1;
    this.form.reset({
      badge: 'Aviso Importante',
      titulo: '',
      mensagem: '',
      botaoTexto: '',
      botaoLink: '',
      iniciaEm: '',
      expiraEm: '',
      ordem: proximaOrdem,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(aviso: AvisoDto): void {
    this.editandoId.set(aviso.id);
    this.form.patchValue({
      badge: aviso.badge || 'Aviso Importante',
      titulo: aviso.titulo,
      mensagem: aviso.mensagem ?? '',
      botaoTexto: aviso.botaoTexto ?? '',
      botaoLink: aviso.botaoLink ?? '',
      iniciaEm: this.paraInputDateTimeLocal(aviso.iniciaEm),
      expiraEm: this.paraInputDateTimeLocal(aviso.expiraEm),
      ordem: aviso.ordem,
      ativo: aviso.ativo,
    });
    this.modalAberto.set(true);
  }

  fecharModal(): void {
    this.modalAberto.set(false);
    this.editandoId.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const iniciaEmIso = this.deInputDateTimeLocal(v.iniciaEm);
    const expiraEmIso = this.deInputDateTimeLocal(v.expiraEm);

    if (iniciaEmIso && expiraEmIso && new Date(expiraEmIso) <= new Date(iniciaEmIso)) {
      this.mostrarFeedback('erro', 'A data de expiração do aviso deve ser posterior à data de início.');
      return;
    }

    this.salvando.set(true);
    const payload: SalvarAvisoRequest = {
      badge: v.badge?.trim() || 'Aviso Importante',
      titulo: v.titulo.trim(),
      mensagem: v.mensagem?.trim() ?? '',
      botaoTexto: v.botaoTexto?.trim() ?? '',
      botaoLink: v.botaoLink?.trim() ?? '',
      iniciaEm: iniciaEmIso,
      expiraEm: expiraEmIso,
      ordem: Number(v.ordem) || 1,
      ativo: v.ativo,
    };

    const req$ = this.editandoId()
      ? this.adminService.atualizarAviso(this.editandoId()!, payload)
      : this.adminService.criarAviso(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.sitePublicoService.carregar(true);
        this.mostrarFeedback('sucesso', 'Aviso salvo e refletido no site público!');
      },
      error: (err) => {
        this.salvando.set(false);
        this.mostrarFeedback(
          'erro',
          err?.error?.mensagem ?? 'Não foi possível salvar o aviso.'
        );
      },
    });
  }

  alternarAtivo(aviso: AvisoDto): void {
    const payload: SalvarAvisoRequest = {
      badge: aviso.badge || 'Aviso Importante',
      titulo: aviso.titulo,
      mensagem: aviso.mensagem ?? '',
      botaoTexto: aviso.botaoTexto ?? '',
      botaoLink: aviso.botaoLink ?? '',
      iniciaEm: aviso.iniciaEm ?? null,
      expiraEm: aviso.expiraEm ?? null,
      ordem: aviso.ordem,
      ativo: !aviso.ativo,
    };

    this.adminService.atualizarAviso(aviso.id, payload).subscribe({
      next: () => {
        this.carregar();
        this.sitePublicoService.carregar(true);
        this.mostrarFeedback(
          'sucesso',
          `Aviso ${!aviso.ativo ? 'ativado' : 'ocultado'} com sucesso.`
        );
      },
      error: () => this.mostrarFeedback('erro', 'Erro ao alterar a visibilidade do aviso.'),
    });
  }

  solicitarExclusao(aviso: AvisoDto): void {
    this.itemParaExcluir.set(aviso);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerAviso(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.sitePublicoService.carregar(true);
        this.mostrarFeedback('sucesso', 'Aviso removido com sucesso.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Não foi possível remover o aviso.');
      },
    });
  }

  obterStatusAviso(aviso: AvisoDto): { texto: string; classe: string } {
    if (!aviso.ativo) {
      return { texto: 'Oculto', classe: 'admin-badge-muted' };
    }
    if (this.estaExpirado(aviso.expiraEm)) {
      return { texto: 'Expirado', classe: 'bg-danger text-white' };
    }
    if (this.aindaNaoIniciou(aviso.iniciaEm)) {
      return { texto: 'Agendado', classe: 'admin-badge-yellow' };
    }
    return { texto: 'Visível', classe: 'bg-success text-white' };
  }

  formatarDataHora(iso?: string | null): string {
    if (!iso) return '';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private estaVisivelAgora(aviso: AvisoDto): boolean {
    if (!aviso.ativo || !aviso.titulo?.trim()) return false;
    return !this.aindaNaoIniciou(aviso.iniciaEm) && !this.estaExpirado(aviso.expiraEm);
  }

  private aindaNaoIniciou(iniciaEm?: string | null): boolean {
    if (!iniciaEm) return false;
    const ms = new Date(iniciaEm).getTime();
    return !Number.isNaN(ms) && ms > this.agoraMs();
  }

  private estaExpirado(expiraEm?: string | null): boolean {
    if (!expiraEm) return false;
    const ms = new Date(expiraEm).getTime();
    return !Number.isNaN(ms) && ms <= this.agoraMs();
  }

  private eventoDataPassou(dataEvento?: string | null): boolean {
    if (!dataEvento) return false;
    const partes = dataEvento.slice(0, 10).split('-').map(Number);
    if (partes.length !== 3 || partes.some(Number.isNaN)) return false;
    const [ano, mes, dia] = partes;
    const fimDoDiaMs = new Date(ano, mes - 1, dia, 23, 59, 59, 999).getTime();
    return fimDoDiaMs < this.agoraMs();
  }

  private paraInputDateTimeLocal(iso?: string | null): string {
    if (!iso) return '';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }

  private deInputDateTimeLocal(valor: string): string | null {
    if (!valor) return null;
    const dt = new Date(valor);
    return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
