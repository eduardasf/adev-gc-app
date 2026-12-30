import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventoDto, OpcaoSelect, SalvarEventoRequest, TipoEvento } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
  selector: 'app-eventos-admin',
  imports: [CommonModule, ReactiveFormsModule, ConfirmModalComponent, AdevSelectComponent, AdevDatePickerComponent, AdminPageHeaderComponent],
  templateUrl: './eventos-admin.component.html'
})
export class EventosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  readonly mesesSiglas: OpcaoSelect[] = [
    { valor: 'JAN', label: 'JAN' },
    { valor: 'FEV', label: 'FEV' },
    { valor: 'MAR', label: 'MAR' },
    { valor: 'ABR', label: 'ABR' },
    { valor: 'MAI', label: 'MAI' },
    { valor: 'JUN', label: 'JUN' },
    { valor: 'JUL', label: 'JUL' },
    { valor: 'AGO', label: 'AGO' },
    { valor: 'SET', label: 'SET' },
    { valor: 'OUT', label: 'OUT' },
    { valor: 'NOV', label: 'NOV' },
    { valor: 'DEZ', label: 'DEZ' },
  ];

  readonly diasSiglas: OpcaoSelect[] = [
    { valor: 'DOM', label: 'DOM' },
    { valor: 'SEG', label: 'SEG' },
    { valor: 'TER', label: 'TER' },
    { valor: 'QUA', label: 'QUA' },
    { valor: 'QUI', label: 'QUI' },
    { valor: 'SEX', label: 'SEX' },
    { valor: 'SÁB', label: 'SÁB' },
  ];

  eventos = signal<EventoDto[]>([]);
  filtro = signal<'todos' | 'recorrentes' | 'pontuais'>('todos');
  carregando = signal(true);
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<EventoDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  eventosFiltrados = computed(() => {
    const f = this.filtro();
    const lista = this.eventos();
    if (f === 'recorrentes') return lista.filter((e) => e.tipo === 1);
    if (f === 'pontuais') return lista.filter((e) => e.tipo === 2);
    return lista;
  });

  form = this.fb.nonNullable.group({
    tipo: [1 as TipoEvento, [Validators.required]],
    titulo: ['', [Validators.required, Validators.maxLength(200)]],
    horario: ['', [Validators.required, Validators.maxLength(50)]],
    frequencia: ['', [Validators.required, Validators.maxLength(120)]],
    diaSemanaSigla: ['TER'],
    dataEvento: [''],
    dia: [''],
    mes: [''],
    descricao: ['', [Validators.required]],
    destaque: [false],
    exibirNoFooter: [true],
    exibirNosAvisos: [false],
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.adminService.listarEventos().subscribe({
      next: (lista) => {
        this.eventos.set(lista);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.form.reset({
      tipo: 1,
      titulo: '',
      horario: '',
      frequencia: '',
      diaSemanaSigla: 'TER',
      dataEvento: '',
      dia: '',
      mes: '',
      descricao: '',
      destaque: false,
      exibirNoFooter: true,
      exibirNosAvisos: false,
      ordem: 1,
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(ev: EventoDto): void {
    this.editandoId.set(ev.id);
    this.form.patchValue({
      tipo: ev.tipo,
      titulo: ev.titulo,
      horario: ev.horario,
      frequencia: ev.frequencia,
      diaSemanaSigla: ((ev.diaSemanaSigla ?? '').toUpperCase() === 'SAB' ? 'SÁB' : (ev.diaSemanaSigla ?? '').toUpperCase()),
      dataEvento: ev.dataEvento ? ev.dataEvento.slice(0, 10) : '',
      dia: ev.dia ?? '',
      mes: (ev.mes ?? '').toUpperCase(),
      descricao: ev.descricao,
      destaque: ev.destaque,
      exibirNoFooter: ev.exibirNoFooter,
      exibirNosAvisos: ev.exibirNosAvisos,
      ordem: ev.ordem,
      ativo: ev.ativo,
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

    this.salvando.set(true);
    const v = this.form.getRawValue();

    const payload: SalvarEventoRequest = {
      tipo: Number(v.tipo) as TipoEvento,
      titulo: v.titulo,
      horario: v.horario,
      frequencia: v.frequencia,
      diaSemanaSigla: v.tipo == 1 ? v.diaSemanaSigla : null,
      dataEvento: v.tipo == 2 && v.dataEvento ? v.dataEvento : null,
      dia: v.tipo == 2 ? v.dia : null,
      mes: v.tipo == 2 ? v.mes : null,
      descricao: v.descricao,
      destaque: v.destaque,
      exibirNoFooter: v.tipo == 1 && v.exibirNoFooter,
      exibirNosAvisos: v.tipo == 2 && v.exibirNosAvisos,
      ordem: Number(v.ordem) || 0,
      ativo: v.ativo,
    };

    const req$ = this.editandoId()
      ? this.adminService.atualizarEvento(this.editandoId()!, payload)
      : this.adminService.criarEvento(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Evento salvo e refletido automaticamente no site público!');
      },
      error: () => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível salvar o evento.');
      },
    });
  }

  alternarAtivo(ev: EventoDto): void {
    const payload: SalvarEventoRequest = {
      tipo: ev.tipo,
      titulo: ev.titulo,
      horario: ev.horario,
      frequencia: ev.frequencia,
      diaSemanaSigla: ev.diaSemanaSigla,
      dataEvento: ev.dataEvento ? ev.dataEvento.slice(0, 10) : null,
      dia: ev.dia,
      mes: ev.mes,
      descricao: ev.descricao,
      destaque: ev.destaque,
      exibirNoFooter: ev.exibirNoFooter,
      exibirNosAvisos: ev.exibirNosAvisos,
      ordem: ev.ordem,
      ativo: !ev.ativo,
    };

    this.adminService.atualizarEvento(ev.id, payload).subscribe({
      next: () => {
        this.carregar();
        this.mostrarFeedback('sucesso', `Evento ${!ev.ativo ? 'ativado' : 'desativado'} com sucesso.`);
      },
      error: () => this.mostrarFeedback('erro', 'Erro ao alterar o status do evento.'),
    });
  }

  solicitarExclusao(ev: EventoDto): void {
    this.itemParaExcluir.set(ev);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerEvento(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.mostrarFeedback('sucesso', 'Evento removido com sucesso.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Não foi possível remover o evento.');
      },
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
