import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AnotacaoCalendarioDto,
  EventoDto,
  InformacaoIgrejaDto,
} from '../../../models/admin.models';
import { AdminService } from '../../../services/admin.service';
import { AuthService } from '../../../services/auth.service';

interface DiaCalendario {
  numero: number;
  dataIso: string;
  ehHoje: boolean;
  anotacoes: AnotacaoCalendarioDto[];
}

@Component({
  selector: 'app-painel',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './painel.component.html',
  styleUrl: './painel.component.scss',
})
export class PainelComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  informacoes = signal<InformacaoIgrejaDto | null>(null);
  eventos = signal<EventoDto[]>([]);
  anotacoes = signal<AnotacaoCalendarioDto[]>([]);

  hoje = new Date();
  anoAtual = signal(this.hoje.getFullYear());
  mesAtual = signal(this.hoje.getMonth() + 1); // 1..12
  diaSelecionadoIso = signal<string>(this.formatarIso(this.hoje));
  editandoId = signal<string | null>(null);
  salvandoAnotacao = signal(false);

  readonly coresDisponiveis = [
    { valor: '#f9a728', nome: 'Dourado' },
    { valor: '#0e2032', nome: 'Azul Marinho' },
    { valor: '#198754', nome: 'Verde' },
    { valor: '#dc3545', nome: 'Vermelho' },
    { valor: '#6f42c1', nome: 'Roxo' },
  ];

  formAnotacao = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    descricao: ['', [Validators.maxLength(1000)]],
    data: [this.formatarIso(this.hoje), [Validators.required]],
    cor: ['#f9a728', [Validators.required]],
  });

  nomeMesAtual = computed(() => {
    const data = new Date(this.anoAtual(), this.mesAtual() - 1, 1);
    return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  });

  espacosVaziosInicio = computed(() => {
    const primeiroDiaSemana = new Date(this.anoAtual(), this.mesAtual() - 1, 1).getDay();
    return Array.from({ length: primeiroDiaSemana }, (_, i) => i);
  });

  diasDoMes = computed<DiaCalendario[]>(() => {
    const ano = this.anoAtual();
    const mes = this.mesAtual();
    const totalDias = new Date(ano, mes, 0).getDate();
    const hojeIso = this.formatarIso(this.hoje);
    const listaAnotacoes = this.anotacoes();

    return Array.from({ length: totalDias }, (_, idx) => {
      const numero = idx + 1;
      const dataIso = `${ano}-${String(mes).padStart(2, '0')}-${String(numero).padStart(2, '0')}`;
      return {
        numero,
        dataIso,
        ehHoje: dataIso === hojeIso,
        anotacoes: listaAnotacoes.filter((a) => a.data.slice(0, 10) === dataIso),
      };
    });
  });

  anotacoesDoDiaSelecionado = computed(() =>
    this.anotacoes().filter((a) => a.data.slice(0, 10) === this.diaSelecionadoIso())
  );

  proximosEventos = computed(() =>
    this.eventos().filter((e) => e.ativo).slice(0, 5)
  );

  ngOnInit(): void {
    this.carregarDadosDashboard();
    this.carregarAnotacoes();
  }

  carregarDadosDashboard(): void {
    this.adminService.obterInformacoes().subscribe({
      next: (info) => this.informacoes.set(info),
    });

    this.adminService.listarEventos().subscribe({
      next: (lista) => this.eventos.set(lista),
    });
  }

  carregarAnotacoes(): void {
    this.adminService
      .listarAnotacoesCalendario(this.anoAtual(), this.mesAtual())
      .subscribe({
        next: (lista) => this.anotacoes.set(lista),
      });
  }

  mudarMes(delta: number): void {
    let novoMes = this.mesAtual() + delta;
    let novoAno = this.anoAtual();

    if (novoMes < 1) {
      novoMes = 12;
      novoAno--;
    } else if (novoMes > 12) {
      novoMes = 1;
      novoAno++;
    }

    this.mesAtual.set(novoMes);
    this.anoAtual.set(novoAno);
    this.carregarAnotacoes();
  }

  selecionarDia(dataIso: string): void {
    this.diaSelecionadoIso.set(dataIso);
    this.cancelarEdicao();
    this.formAnotacao.patchValue({ data: dataIso });
  }

  editarAnotacao(anotacao: AnotacaoCalendarioDto): void {
    this.editandoId.set(anotacao.id);
    this.formAnotacao.patchValue({
      titulo: anotacao.titulo,
      descricao: anotacao.descricao,
      data: anotacao.data.slice(0, 10),
      cor: anotacao.cor,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.formAnotacao.reset({
      titulo: '',
      descricao: '',
      data: this.diaSelecionadoIso(),
      cor: '#f9a728',
    });
  }

  salvarAnotacao(): void {
    if (this.formAnotacao.invalid) {
      this.formAnotacao.markAllAsTouched();
      return;
    }

    this.salvandoAnotacao.set(true);
    const payload = this.formAnotacao.getRawValue();
    const idEdicao = this.editandoId();

    const operacao$ = idEdicao
      ? this.adminService.atualizarAnotacaoCalendario(idEdicao, payload)
      : this.adminService.criarAnotacaoCalendario(payload);

    operacao$.subscribe({
      next: () => {
        this.salvandoAnotacao.set(false);
        this.cancelarEdicao();
        this.carregarAnotacoes();
      },
      error: () => {
        this.salvandoAnotacao.set(false);
      },
    });
  }

  excluirAnotacao(id: string): void {
    this.adminService.removerAnotacaoCalendario(id).subscribe({
      next: () => {
        if (this.editandoId() === id) {
          this.cancelarEdicao();
        }
        this.carregarAnotacoes();
      },
    });
  }

  private formatarIso(data: Date): string {
    return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
  }
}
