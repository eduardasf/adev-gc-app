import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IrmaoIgrejaDto, MinisterioDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { formatarTelefone, paraNumeroComDdi55 } from '@shared/utils/telefone.utils';

@Component({
  selector: 'app-irmaos-admin',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    AdevSelectComponent,
    ConfirmModalComponent,
    AdminPageHeaderComponent,
  ],
  templateUrl: './irmaos-admin.component.html',
})
export class IrmaosAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  opcoesService = inject(OpcoesService);

  irmaos = signal<IrmaoIgrejaDto[]>([]);
  ministeriosDisponiveis = signal<MinisterioDto[]>([]);
  ministeriosSelecionados = signal<string[]>([]);
  carregando = signal(true);

  termoBusca = signal('');
  mesFiltro = signal<number>(0);
  statusFiltro = signal<'todos' | 'ativos' | 'inativos'>('todos');

  itensPorPagina = signal(10);
  paginaAtual = signal(1);
  ordenarPor = signal<'nome' | 'telefone' | 'dataNascimento' | 'ativo'>('nome');
  ordenarDirecao = signal<'asc' | 'desc'>('asc');

  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  itemParaExcluir = signal<IrmaoIgrejaDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  readonly mesAtual = new Date().getMonth() + 1;

  irmaosFiltrados = computed(() => {
    const termo = this.termoBusca().trim().toLowerCase();
    const mes = Number(this.mesFiltro()) || 0;
    const status = this.statusFiltro();

    return this.irmaos().filter((item) => {
      if (status === 'ativos' && !item.ativo) {
        return false;
      }
      if (status === 'inativos' && item.ativo) {
        return false;
      }
      if (mes > 0 && this.extrairMes(item.dataNascimento) !== mes) {
        return false;
      }
      if (!termo) {
        return true;
      }

      return (
        item.nome.toLowerCase().includes(termo) ||
        item.telefone.toLowerCase().includes(termo)
      );
    });
  });

  irmaosOrdenados = computed(() => {
    const campo = this.ordenarPor();
    const fator = this.ordenarDirecao() === 'asc' ? 1 : -1;

    return [...this.irmaosFiltrados()].sort((a, b) => {
      if (campo === 'ativo') {
        return (Number(a.ativo) - Number(b.ativo)) * fator;
      }
      if (campo === 'dataNascimento') {
        return a.dataNascimento.localeCompare(b.dataNascimento) * fator;
      }
      if (campo === 'telefone') {
        return a.telefone.localeCompare(b.telefone, 'pt-BR') * fator;
      }
      return a.nome.localeCompare(b.nome, 'pt-BR') * fator;
    });
  });

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.irmaosOrdenados().length / this.itensPorPagina()))
  );

  irmaosPaginados = computed(() => {
    const tamanho = this.itensPorPagina();
    const pagina = Math.min(this.paginaAtual(), this.totalPaginas());
    const inicio = (pagina - 1) * tamanho;
    return this.irmaosOrdenados().slice(inicio, inicio + tamanho);
  });

  paginasVisiveis = computed(() => {
    const total = this.totalPaginas();
    const atual = Math.min(this.paginaAtual(), total);
    const inicio = Math.max(1, atual - 2);
    const fim = Math.min(total, inicio + 4);
    const lista: number[] = [];
    for (let i = Math.max(1, fim - 4); i <= fim; i++) {
      lista.push(i);
    }
    return lista;
  });

  inicioExibicao = computed(() => {
    const total = this.irmaosOrdenados().length;
    if (total === 0) {
      return 0;
    }
    const pagina = Math.min(this.paginaAtual(), this.totalPaginas());
    return (pagina - 1) * this.itensPorPagina() + 1;
  });

  fimExibicao = computed(() => {
    const total = this.irmaosOrdenados().length;
    const pagina = Math.min(this.paginaAtual(), this.totalPaginas());
    return Math.min(total, pagina * this.itensPorPagina());
  });

  totalAniversariantesMes = computed(
    () => this.irmaos().filter((i) => this.extrairMes(i.dataNascimento) === this.mesAtual).length
  );

  temFiltroAtivo = computed(
    () =>
      this.termoBusca().trim().length > 0 ||
      this.mesFiltro() > 0 ||
      this.statusFiltro() !== 'todos'
  );

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    telefone: ['', [Validators.required, Validators.maxLength(30)]],
    dataNascimento: ['', [Validators.required]],
    ativo: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.adminService.listarIrmaos().subscribe({
      next: (lista) => {
        this.irmaos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível carregar os cadastros dos membros.');
      },
    });

    this.adminService.listarMinisterios().subscribe({
      next: (lista) => this.ministeriosDisponiveis.set(lista),
    });
  }

  atualizarBusca(valor: string): void {
    this.termoBusca.set(valor);
    this.paginaAtual.set(1);
  }

  atualizarMesFiltro(mes: number): void {
    this.mesFiltro.set(Number(mes) || 0);
    this.paginaAtual.set(1);
  }

  atualizarStatusFiltro(status: 'todos' | 'ativos' | 'inativos'): void {
    this.statusFiltro.set(status);
    this.paginaAtual.set(1);
  }

  alternarAniversariantesMes(): void {
    this.mesFiltro.set(this.mesFiltro() === this.mesAtual ? 0 : this.mesAtual);
    this.paginaAtual.set(1);
  }

  limparFiltros(): void {
    this.termoBusca.set('');
    this.mesFiltro.set(0);
    this.statusFiltro.set('todos');
    this.paginaAtual.set(1);
  }

  irParaPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas()) {
      return;
    }
    this.paginaAtual.set(pagina);
  }

  atualizarTamanhoPagina(tamanho: number): void {
    this.itensPorPagina.set(Number(tamanho) || 10);
    this.paginaAtual.set(1);
  }

  alternarOrdenacao(campo: 'nome' | 'telefone' | 'dataNascimento' | 'ativo'): void {
    if (this.ordenarPor() === campo) {
      this.ordenarDirecao.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.ordenarPor.set(campo);
      this.ordenarDirecao.set('asc');
    }
    this.paginaAtual.set(1);
  }

  iconeOrdenacao(campo: 'nome' | 'telefone' | 'dataNascimento' | 'ativo'): string {
    if (this.ordenarPor() !== campo) {
      return 'fa-solid fa-sort text-muted opacity-50';
    }
    return this.ordenarDirecao() === 'asc'
      ? 'fa-solid fa-sort-up text-warning'
      : 'fa-solid fa-sort-down text-warning';
  }

  aoDigitarTelefone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatado = formatarTelefone(input.value);
    this.form.controls.telefone.setValue(formatado, { emitEvent: false });
    input.value = formatado;
  }

  abrirModalNovo(): void {
    this.editandoId.set(null);
    this.ministeriosSelecionados.set([]);
    this.form.reset({
      nome: '',
      telefone: '',
      dataNascimento: '',
      ativo: true,
    });
    this.modalAberto.set(true);
  }

  editar(irmao: IrmaoIgrejaDto): void {
    this.editandoId.set(irmao.id);
    this.ministeriosSelecionados.set((irmao.ministerios ?? []).map((m) => m.ministerioId));
    const dataIso = irmao.dataNascimento ? irmao.dataNascimento.slice(0, 10) : '';
    this.form.patchValue({
      nome: irmao.nome,
      telefone: formatarTelefone(irmao.telefone),
      dataNascimento: dataIso === '1900-01-01' ? '' : dataIso,
      ativo: irmao.ativo,
    });
    this.modalAberto.set(true);
  }

  alternarMinisterio(ministerioId: string): void {
    this.ministeriosSelecionados.update((atual) =>
      atual.includes(ministerioId)
        ? atual.filter((id) => id !== ministerioId)
        : [...atual, ministerioId]
    );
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

    const bruto = this.form.getRawValue();
    const telefoneFormatado = formatarTelefone(bruto.telefone);
    const digitos = telefoneFormatado.replace(/\D/g, '');
    if (digitos.length < 10) {
      this.form.controls.telefone.setErrors({ invalido: true });
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    const payload = {
      nome: bruto.nome.trim(),
      telefone: telefoneFormatado,
      dataNascimento: `${bruto.dataNascimento}T00:00:00.000Z`,
      ativo: bruto.ativo,
      ministerioIds: this.ministeriosSelecionados(),
    };

    const req$ = this.editandoId()
      ? this.adminService.atualizarIrmao(this.editandoId()!, payload)
      : this.adminService.criarIrmao(payload);

    req$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
        this.mostrarFeedback('sucesso', 'Cadastro salvo com sucesso!');
      },
      error: (err) => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', err?.error?.erro || 'Erro ao salvar cadastro.');
      },
    });
  }

  solicitarExclusao(irmao: IrmaoIgrejaDto): void {
    this.itemParaExcluir.set(irmao);
  }

  cancelarExclusao(): void {
    this.itemParaExcluir.set(null);
  }

  confirmarExclusao(): void {
    const irmao = this.itemParaExcluir();
    if (!irmao) {
      return;
    }

    this.adminService.removerIrmao(irmao.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        this.carregar();
        this.mostrarFeedback('sucesso', 'Cadastro removido com sucesso.');
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao remover cadastro.');
      },
    });
  }

  formatarDataNascimento(iso: string): string {
    if (!iso || iso.startsWith('1900-01-01')) {
      return 'Não informada';
    }
    const partes = iso.slice(0, 10).split('-');
    if (partes.length !== 3) {
      return iso;
    }
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  iniciais(nome: string): string {
    const partes = (nome || '').trim().split(/\s+/);
    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }
    return `${partes[0][0] ?? ''}${partes[partes.length - 1][0] ?? ''}`.toUpperCase();
  }

  ehAniversarianteDoMes(iso: string): boolean {
    return this.extrairMes(iso) === this.mesAtual;
  }

  linkWhatsapp(telefone: string): string {
    const numero = paraNumeroComDdi55(telefone);
    return numero ? `https://wa.me/${numero}` : '';
  }

  private extrairMes(iso: string): number {
    if (!iso || iso.length < 7) {
      return 0;
    }
    return Number(iso.slice(5, 7));
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
