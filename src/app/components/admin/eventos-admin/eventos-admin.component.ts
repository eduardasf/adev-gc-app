import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventoDto, SalvarEventoRequest, TipoEvento } from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-eventos-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './eventos-admin.component.html',
})
export class EventosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);

  eventos = signal<EventoDto[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  mensagem = signal<string | null>(null);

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
    ordem: [1],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.adminService.listarEventos().subscribe({
      next: (lista) => this.eventos.set(lista),
    });
  }

  editar(ev: EventoDto): void {
    this.editandoId.set(ev.id);
    this.mensagem.set(null);
    this.form.patchValue({
      tipo: ev.tipo,
      titulo: ev.titulo,
      horario: ev.horario,
      frequencia: ev.frequencia,
      diaSemanaSigla: ev.diaSemanaSigla ?? '',
      dataEvento: ev.dataEvento ? ev.dataEvento.slice(0, 10) : '',
      dia: ev.dia ?? '',
      mes: ev.mes ?? '',
      descricao: ev.descricao,
      destaque: ev.destaque,
      exibirNoFooter: ev.exibirNoFooter,
      ordem: ev.ordem,
      ativo: ev.ativo,
    });
  }

  cancelar(): void {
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
      ordem: Number(v.ordem) || 0,
      ativo: v.ativo,
    };

    const req$ = this.editandoId()
      ? this.adminService.atualizarEvento(this.editandoId()!, payload)
      : this.adminService.criarEvento(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.mensagem.set('Evento salvo e atualizado no site público!');
        this.cancelar();
        this.carregar();
      },
      error: () => this.salvando.set(false),
    });
  }

  remover(id: string): void {
    this.adminService.removerEvento(id).subscribe({
      next: () => {
        if (this.editandoId() === id) this.cancelar();
        this.carregar();
      },
    });
  }
}
