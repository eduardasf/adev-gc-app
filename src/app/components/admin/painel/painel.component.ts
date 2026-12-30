import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AnotacaoCalendarioDto,
  EventoDto,
  InformacaoIgrejaDto,
} from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { AuthService } from '@services/auth.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';

interface DiaCalendario {
  numero: number;
  dataIso: string;
  ehHoje: boolean;
  anotacoes: AnotacaoCalendarioDto[];
  eventos: EventoDto[];
}

@Component({
    selector: 'app-painel',
    imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, ConfirmModalComponent, AdevSelectComponent, AdevDatePickerComponent],
    templateUrl: './painel.component.html',
    styleUrl: './painel.component.scss'
})
export class PainelComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  authService = inject(AuthService);
  opcoesService = inject(OpcoesService);

  informacoes = signal<InformacaoIgrejaDto | null>(null);
  eventos = signal<EventoDto[]>([]);
  anotacoes = signal<AnotacaoCalendarioDto[]>([]);
  carregando = signal(true);

  hoje = new Date();
  anoAtual = signal(this.hoje.getFullYear());
  mesAtual = signal(this.hoje.getMonth() + 1);
  diaSelecionadoIso = signal<string>(this.formatarIso(this.hoje));

  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvandoAnotacao = signal(false);
  itemParaExcluir = signal<AnotacaoCalendarioDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  formAnotacao = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    descricao: ['', [Validators.maxLength(1000)]],
    data: [this.formatarIso(this.hoje), [Validators.required]],
    cor: ['#f9a728', [Validators.required]],
  });

  saudacao = computed(() => {
    const hora = new Date().getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  });

  ehNoite = computed(() => this.saudacao() === 'Boa noite');

  dataHojeFormatada = computed(() =>
    this.hoje.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
    })
  );

  opcoesMeses = computed(() =>
    this.opcoesService.mesesAno().filter((m) => Number(m.valor) >= 1)
  );

  opcoesAnos = computed(() => {
    const anoBase = this.hoje.getFullYear();
    const anos: { valor: number; label: string }[] = [];
    for (let ano = anoBase - 5; ano <= anoBase + 5; ano++) {
      anos.push({ valor: ano, label: String(ano) });
    }
    return anos;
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
    const listaEventos = this.eventos().filter((e) => e.ativo && e.tipo === 2 && e.dataEvento);

    return Array.from({ length: totalDias }, (_, idx) => {
      const numero = idx + 1;
      const dataIso = `${ano}-${String(mes).padStart(2, '0')}-${String(numero).padStart(2, '0')}`;
      return {
        numero,
        dataIso,
        ehHoje: dataIso === hojeIso,
        anotacoes: listaAnotacoes.filter((a) => a.data.slice(0, 10) === dataIso),
        eventos: listaEventos.filter((e) => e.dataEvento?.slice(0, 10) === dataIso),
      };
    });
  });

  anotacoesDoDiaSelecionado = computed(() =>
    this.anotacoes().filter((a) => a.data.slice(0, 10) === this.diaSelecionadoIso())
  );

  eventosDoDiaSelecionado = computed(() =>
    this.eventos().filter(
      (e) => e.ativo && e.tipo === 2 && e.dataEvento?.slice(0, 10) === this.diaSelecionadoIso()
    )
  );

  proximosEventos = computed(() =>
    this.eventos().filter((e) => e.ativo).slice(0, 6)
  );

  ngOnInit(): void {
    this.carregarDadosDashboard();
    this.carregarAnotacoes();
  }

  carregarDadosDashboard(): void {
    this.carregando.set(true);
    this.adminService.obterInformacoes().subscribe({
      next: (info) => {
        this.informacoes.set(info);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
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
    this.diaSelecionadoIso.set(this.dataPadraoDoMes(novoAno, novoMes));
    this.carregarAnotacoes();
  }

  selecionarMes(mes: number | string | null): void {
    const novoMes = Number(mes);
    if (!novoMes || novoMes < 1 || novoMes > 12 || novoMes === this.mesAtual()) {
      return;
    }
    this.mesAtual.set(novoMes);
    this.diaSelecionadoIso.set(this.dataPadraoDoMes(this.anoAtual(), novoMes));
    this.carregarAnotacoes();
  }

  selecionarAno(ano: number | string | null): void {
    const novoAno = Number(ano);
    if (!novoAno || novoAno === this.anoAtual()) {
      return;
    }
    this.anoAtual.set(novoAno);
    this.diaSelecionadoIso.set(this.dataPadraoDoMes(novoAno, this.mesAtual()));
    this.carregarAnotacoes();
  }

  selecionarDia(dataIso: string): void {
    this.diaSelecionadoIso.set(dataIso);
  }

  abrirModalNovaAnotacao(dataIso?: string): void {
    const prefixoMes = `${this.anoAtual()}-${String(this.mesAtual()).padStart(2, '0')}`;
    const selecionadoAtual = this.diaSelecionadoIso();
    const dataAlvo =
      dataIso ??
      (selecionadoAtual.startsWith(prefixoMes)
        ? selecionadoAtual
        : this.dataPadraoDoMes(this.anoAtual(), this.mesAtual()));
    this.diaSelecionadoIso.set(dataAlvo);
    this.editandoId.set(null);
    this.formAnotacao.reset({
      titulo: '',
      descricao: '',
      data: dataAlvo,
      cor: '#f9a728',
    });
    this.modalAberto.set(true);
  }

  private dataPadraoDoMes(ano: number, mes: number): string {
    const ehMesAtual = ano === this.hoje.getFullYear() && mes === this.hoje.getMonth() + 1;
    if (ehMesAtual) {
      return this.formatarIso(this.hoje);
    }
    return `${ano}-${String(mes).padStart(2, '0')}-01`;
  }

  abrirModalEditarAnotacao(anotacao: AnotacaoCalendarioDto): void {
    this.editandoId.set(anotacao.id);
    this.formAnotacao.patchValue({
      titulo: anotacao.titulo,
      descricao: anotacao.descricao,
      data: anotacao.data.slice(0, 10),
      cor: anotacao.cor,
    });
    this.modalAberto.set(true);
  }

  fecharModal(): void {
    this.modalAberto.set(false);
    this.editandoId.set(null);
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
        this.fecharModal();
        this.carregarAnotacoes();
        this.mostrarFeedback('sucesso', idEdicao ? 'Anotação atualizada com sucesso.' : 'Anotação interna criada com sucesso.');
      },
      error: () => {
        this.salvandoAnotacao.set(false);
        this.mostrarFeedback('erro', 'Não foi possível salvar a anotação.');
      },
    });
  }

  solicitarExclusao(anotacao: AnotacaoCalendarioDto): void {
    this.itemParaExcluir.set(anotacao);
  }

  confirmarExclusao(): void {
    const item = this.itemParaExcluir();
    if (!item) return;

    this.adminService.removerAnotacaoCalendario(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregarAnotacoes();
        this.mostrarFeedback('sucesso', 'Anotação removida.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao excluir a anotação.');
      },
    });
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }

  private formatarIso(data: Date): string {
    return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
  }
}
