import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { EscalaItemDto, MembroEscalaResumoDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const NOMES_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const DIAS_SEMANA_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const FUNCOES_SUGERIDAS = [
  'Portaria',
  'Recepção',
  'Som / Mídia',
  'Louvor',
  'Palavra',
  'Oração',
  'Diaconia',
  'Santa Ceia',
  'Intercessão',
  'Infantil',
  'Limpeza',
];

@Component({
  selector: 'app-escala-admin',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AdevSelectComponent,
    AdevDatePickerComponent,
    AdminPageHeaderComponent,
    ConfirmModalComponent,
  ],
  templateUrl: './escala-admin.component.html',
})
export class EscalaAdminComponent implements OnInit, OnDestroy {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);
  opcoesService = inject(OpcoesService);

  readonly funcoesSugeridas = FUNCOES_SUGERIDAS;
  readonly opcoesMeses = NOMES_MESES.map((label, idx) => ({ valor: idx + 1, label }));

  private hoje = new Date();
  anoSelecionado = signal<number>(this.hoje.getFullYear());
  mesSelecionado = signal<number>(this.hoje.getMonth() + 1);

  itens = signal<EscalaItemDto[]>([]);
  membros = signal<MembroEscalaResumoDto[]>([]);
  carregando = signal(true);
  salvando = signal(false);
  editandoId = signal<string | null>(null);
  itemParaExcluir = signal<EscalaItemDto | null>(null);
  confirmarExclusaoMesAberto = signal(false);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  termoMembro = signal('');
  autocompleteMembroAberto = signal(false);

  filtroMembroId = signal<string>('');
  filtroFuncao = signal<string>('');
  ordenarPor = signal<'data' | 'funcao' | 'membroNome'>('data');
  ordenarDirecao = signal<'asc' | 'desc'>('asc');
  itensPorPagina = signal(10);
  paginaAtual = signal(1);

  previewPdfAberto = signal(false);
  previewPdfUrl = signal<SafeResourceUrl | null>(null);
  private previewBlobUrl: string | null = null;

  form = this.fb.nonNullable.group({
    irmaoIgrejaId: ['', [Validators.required]],
    funcao: ['', [Validators.required, Validators.maxLength(120)]],
    data: [this.dataPadraoDoMes(this.hoje.getFullYear(), this.hoje.getMonth() + 1), [Validators.required]],
    observacao: ['', [Validators.maxLength(300)]],
  });

  opcoesAnos = computed(() => {
    const base = this.hoje.getFullYear();
    const anos = new Set<number>();
    for (let a = base - 2; a <= base + 3; a++) {
      anos.add(a);
    }
    anos.add(this.anoSelecionado());
    return Array.from(anos)
      .sort((a, b) => a - b)
      .map((a) => ({ valor: a, label: String(a) }));
  });

  membrosFiltradosAutocomplete = computed(() => {
    const termo = this.termoMembro().trim().toLowerCase();
    const lista = this.membros();
    if (!termo) {
      return lista;
    }
    return lista.filter((m) => m.nome.toLowerCase().includes(termo));
  });

  opcoesMembrosFiltro = computed(() => [
    { valor: '', label: 'Todos os membros' },
    ...this.membros().map((m) => ({ valor: m.id, label: m.nome })),
  ]);

  tituloMesAno = computed(() => {
    const mesNome = NOMES_MESES[this.mesSelecionado() - 1] ?? '';
    return `${mesNome} de ${this.anoSelecionado()}`;
  });

  dataMinimaMes = computed(() => {
    const ano = this.anoSelecionado();
    const mes = String(this.mesSelecionado()).padStart(2, '0');
    return `${ano}-${mes}-01`;
  });

  dataMaximaMes = computed(() => {
    const ano = this.anoSelecionado();
    const mes = this.mesSelecionado();
    const ultimoDia = new Date(ano, mes, 0).getDate();
    return `${ano}-${String(mes).padStart(2, '0')}-${String(ultimoDia).padStart(2, '0')}`;
  });

  itensFiltrados = computed(() => {
    const membroId = this.filtroMembroId();
    const funcao = this.filtroFuncao().trim().toLowerCase();
    return this.itens().filter((item) => {
      if (membroId && item.irmaoIgrejaId !== membroId) {
        return false;
      }
      if (funcao && !item.funcao.toLowerCase().includes(funcao)) {
        return false;
      }
      return true;
    });
  });

  temFiltroAtivo = computed(() => Boolean(this.filtroMembroId() || this.filtroFuncao().trim()));

  itensOrdenados = computed(() => {
    const campo = this.ordenarPor();
    const fator = this.ordenarDirecao() === 'asc' ? 1 : -1;

    return [...this.itensFiltrados()].sort((a, b) => {
      if (campo === 'funcao') {
        return (
          a.funcao.localeCompare(b.funcao, 'pt-BR') * fator ||
          a.data.localeCompare(b.data) ||
          a.membroNome.localeCompare(b.membroNome, 'pt-BR')
        );
      }
      if (campo === 'membroNome') {
        return (
          a.membroNome.localeCompare(b.membroNome, 'pt-BR') * fator ||
          a.data.localeCompare(b.data) ||
          a.funcao.localeCompare(b.funcao, 'pt-BR')
        );
      }
      return (
        a.data.localeCompare(b.data) * fator ||
        a.funcao.localeCompare(b.funcao, 'pt-BR') ||
        a.membroNome.localeCompare(b.membroNome, 'pt-BR')
      );
    });
  });

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.itensOrdenados().length / this.itensPorPagina()))
  );

  itensPaginados = computed(() => {
    const tamanho = this.itensPorPagina();
    const pagina = Math.min(this.paginaAtual(), this.totalPaginas());
    const inicio = (pagina - 1) * tamanho;
    return this.itensOrdenados().slice(inicio, inicio + tamanho);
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

  totalMembrosEscalados = computed(
    () => new Set(this.itensFiltrados().map((item) => item.irmaoIgrejaId)).size
  );

  ngOnInit(): void {
    this.carregarMembros();
    this.carregarEscala();
  }

  ngOnDestroy(): void {
    this.revogarPreviewUrl();
  }

  carregarMembros(): void {
    this.adminService.listarMembrosEscala().subscribe({
      next: (lista) => this.membros.set(lista),
      error: () => this.mostrarFeedback('erro', 'Não foi possível carregar a lista de membros.'),
    });
  }

  carregarEscala(): void {
    this.carregando.set(true);
    this.adminService.listarEscala(this.anoSelecionado(), this.mesSelecionado()).subscribe({
      next: (lista) => {
        this.itens.set(lista);
        this.carregando.set(false);
        if (this.previewPdfAberto()) {
          this.atualizarPreviewPdf();
        }
      },
      error: () => {
        this.carregando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível carregar a escala do mês selecionado.');
      },
    });
  }

  aoMudarMes(mes: number): void {
    this.mesSelecionado.set(Number(mes));
    this.paginaAtual.set(1);
    this.ajustarDataFormularioParaMesSelecionado();
    this.carregarEscala();
  }

  aoMudarAno(ano: number): void {
    const valor = Number(ano);
    if (!valor || valor < 2000 || valor > 2100) {
      return;
    }
    this.anoSelecionado.set(valor);
    this.paginaAtual.set(1);
    this.ajustarDataFormularioParaMesSelecionado();
    this.carregarEscala();
  }

  atualizarFiltroMembro(id: string): void {
    this.filtroMembroId.set(id ?? '');
    this.paginaAtual.set(1);
  }

  atualizarFiltroFuncao(valor: string): void {
    this.filtroFuncao.set(valor ?? '');
    this.paginaAtual.set(1);
  }

  limparFiltros(): void {
    this.filtroMembroId.set('');
    this.filtroFuncao.set('');
    this.paginaAtual.set(1);
  }

  alternarOrdenacao(campo: 'data' | 'funcao' | 'membroNome'): void {
    if (this.ordenarPor() === campo) {
      this.ordenarDirecao.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.ordenarPor.set(campo);
      this.ordenarDirecao.set('asc');
    }
    this.paginaAtual.set(1);
  }

  iconeOrdenacao(campo: 'data' | 'funcao' | 'membroNome'): string {
    if (this.ordenarPor() !== campo) {
      return 'fa-solid fa-sort text-muted opacity-50';
    }
    return this.ordenarDirecao() === 'asc'
      ? 'fa-solid fa-sort-up text-warning'
      : 'fa-solid fa-sort-down text-warning';
  }

  atualizarTamanhoPagina(valor: number): void {
    this.itensPorPagina.set(Number(valor) || 10);
    this.paginaAtual.set(1);
  }

  irParaPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas()) {
      return;
    }
    this.paginaAtual.set(pagina);
  }

  aoDigitarMembro(valor: string): void {
    const texto = valor ?? '';
    this.termoMembro.set(texto);
    this.autocompleteMembroAberto.set(true);

    const matchExato = this.membros().find(
      (m) => m.nome.toLowerCase() === texto.trim().toLowerCase()
    );
    this.form.controls.irmaoIgrejaId.setValue(matchExato ? matchExato.id : '');
    this.form.controls.irmaoIgrejaId.markAsDirty();
  }

  selecionarMembroAutocomplete(membro: MembroEscalaResumoDto): void {
    this.termoMembro.set(membro.nome);
    this.form.controls.irmaoIgrejaId.setValue(membro.id);
    this.form.controls.irmaoIgrejaId.markAsDirty();
    this.autocompleteMembroAberto.set(false);
  }

  fecharAutocompleteComAtraso(): void {
    setTimeout(() => {
      this.autocompleteMembroAberto.set(false);
      this.form.controls.irmaoIgrejaId.markAsTouched();
    }, 180);
  }

  selecionarFuncaoSugerida(funcao: string): void {
    this.form.controls.funcao.setValue(funcao);
    this.form.controls.funcao.markAsDirty();
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const payload = {
      irmaoIgrejaId: v.irmaoIgrejaId,
      funcao: v.funcao.trim(),
      data: v.data,
      observacao: v.observacao.trim() || null,
    };

    if (!payload.funcao) {
      this.form.controls.funcao.setErrors({ required: true });
      return;
    }

    if (payload.data < this.dataMinimaMes() || payload.data > this.dataMaximaMes()) {
      this.mostrarFeedback(
        'erro',
        `A data deve estar dentro de ${this.tituloMesAno()}.`
      );
      return;
    }

    this.salvando.set(true);
    const id = this.editandoId();
    const req$ = id
      ? this.adminService.atualizarItemEscala(id, payload)
      : this.adminService.criarItemEscala(payload);

    req$.subscribe({
      next: (salvo) => {
        this.salvando.set(false);
        this.editandoId.set(null);
        this.termoMembro.set('');
        this.form.patchValue({
          irmaoIgrejaId: '',
          funcao: '',
          observacao: '',
        });
        this.form.markAsPristine();
        this.form.markAsUntouched();

        if (salvo.ano !== this.anoSelecionado() || salvo.mes !== this.mesSelecionado()) {
          this.anoSelecionado.set(salvo.ano);
          this.mesSelecionado.set(salvo.mes);
        }

        this.mostrarFeedback(
          'sucesso',
          id ? 'Escala atualizada com sucesso!' : 'Função adicionada à escala mensal!'
        );
        this.carregarEscala();
      },
      error: (err) => {
        this.salvando.set(false);
        this.mostrarFeedback('erro', err?.error?.mensagem ?? 'Não foi possível salvar a escala.');
      },
    });
  }

  editar(item: EscalaItemDto): void {
    this.editandoId.set(item.id);
    this.termoMembro.set(item.membroNome);
    this.form.patchValue({
      irmaoIgrejaId: item.irmaoIgrejaId,
      funcao: item.funcao,
      data: item.data,
      observacao: item.observacao ?? '',
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.termoMembro.set('');
    this.form.reset({
      irmaoIgrejaId: '',
      funcao: '',
      data: this.dataPadraoDoMes(this.anoSelecionado(), this.mesSelecionado()),
      observacao: '',
    });
  }

  confirmarExclusao(item: EscalaItemDto): void {
    this.itemParaExcluir.set(item);
  }

  excluirConfirmado(): void {
    const item = this.itemParaExcluir();
    if (!item) {
      return;
    }

    this.adminService.removerItemEscala(item.id).subscribe({
      next: () => {
        this.itemParaExcluir.set(null);
        if (this.editandoId() === item.id) {
          this.cancelarEdicao();
        }
        this.mostrarFeedback('sucesso', 'Item removido da escala.');
        this.carregarEscala();
      },
      error: () => {
        this.itemParaExcluir.set(null);
        this.mostrarFeedback('erro', 'Erro ao remover item da escala.');
      },
    });
  }

  confirmarExclusaoMes(): void {
    if (this.itens().length === 0) {
      return;
    }
    this.confirmarExclusaoMesAberto.set(true);
  }

  excluirMesConfirmado(): void {
    this.adminService.removerEscalaMes(this.anoSelecionado(), this.mesSelecionado()).subscribe({
      next: () => {
        this.confirmarExclusaoMesAberto.set(false);
        this.cancelarEdicao();
        this.mostrarFeedback('sucesso', `Escala de ${this.tituloMesAno()} removida com sucesso.`);
        this.carregarEscala();
      },
      error: () => {
        this.confirmarExclusaoMesAberto.set(false);
        this.mostrarFeedback('erro', 'Erro ao remover a escala do mês.');
      },
    });
  }

  abrirPreviewPdf(): void {
    if (this.itensOrdenados().length === 0) {
      this.mostrarFeedback('erro', 'Nenhum registro encontrado para visualizar no PDF.');
      return;
    }
    this.atualizarPreviewPdf();
    this.previewPdfAberto.set(true);
  }

  fecharPreviewPdf(): void {
    this.previewPdfAberto.set(false);
    this.revogarPreviewUrl();
  }

  gerarPdf(): void {
    if (this.itensOrdenados().length === 0) {
      this.mostrarFeedback('erro', 'Nenhum registro encontrado para gerar o PDF.');
      return;
    }

    const doc = this.construirDocumentoPdf();
    const mesPad = String(this.mesSelecionado()).padStart(2, '0');
    doc.save(`escala-${mesPad}-${this.anoSelecionado()}.pdf`);
    this.mostrarFeedback('sucesso', 'PDF da escala gerado com sucesso!');
  }

  formatarDataBr(iso: string): string {
    const [ano, mes, dia] = iso.split('-');
    if (!ano || !mes || !dia) {
      return iso;
    }
    return `${dia}/${mes}/${ano}`;
  }

  obterDiaSemana(iso: string): string {
    const [ano, mes, dia] = iso.split('-').map(Number);
    if (!ano || !mes || !dia) {
      return '';
    }
    const dt = new Date(ano, mes - 1, dia);
    return DIAS_SEMANA_CURTO[dt.getDay()] ?? '';
  }

  private atualizarPreviewPdf(): void {
    const doc = this.construirDocumentoPdf();
    const blob = doc.output('blob');
    this.revogarPreviewUrl();
    this.previewBlobUrl = URL.createObjectURL(blob);
    this.previewPdfUrl.set(
      this.sanitizer.bypassSecurityTrustResourceUrl(`${this.previewBlobUrl}#zoom=page-width`)
    );
  }

  private revogarPreviewUrl(): void {
    if (this.previewBlobUrl) {
      URL.revokeObjectURL(this.previewBlobUrl);
      this.previewBlobUrl = null;
    }
    this.previewPdfUrl.set(null);
  }

  private construirDocumentoPdf(): jsPDF {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setDisplayMode('fullwidth', 'continuous');
    const largura = doc.internal.pageSize.getWidth();
    const tituloPeriodo = this.tituloMesAno();

    // Cabeçalho institucional
    doc.setFillColor(15, 57, 104);
    doc.rect(0, 0, largura, 28, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('ADEV Grande Colorado', 14, 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Escala Mensal de Funções — ${tituloPeriodo}`, 14, 20);

    const dados = this.itensOrdenados();
    const membrosEscalados = new Set(dados.map((item) => item.irmaoIgrejaId)).size;

    // Resumo
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9.5);
    doc.text(
      `Total de escalações: ${dados.length}   |   Membros escalados: ${membrosEscalados}`,
      14,
      36
    );

    const linhas = dados.map((item) => [
      this.formatarDataBr(item.data),
      this.obterDiaSemana(item.data),
      item.funcao,
      item.membroNome,
      item.observacao || '—',
    ]);

    autoTable(doc, {
      startY: 41,
      head: [['Data', 'Dia', 'Função', 'Membro', 'Observação']],
      body: linhas,
      theme: 'striped',
      headStyles: {
        fillColor: [15, 57, 104],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9.5,
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [30, 41, 59],
        cellPadding: 3,
      },
      alternateRowStyles: {
        fillColor: [241, 245, 249],
      },
      columnStyles: {
        0: { cellWidth: 24 },
        1: { cellWidth: 16 },
        2: { cellWidth: 42, fontStyle: 'bold' },
        3: { cellWidth: 52 },
        4: { cellWidth: 'auto' },
      },
      didDrawPage: (data) => {
        const totalPaginas = doc.getNumberOfPages();
        const paginaAtual = data.pageNumber;
        const altura = doc.internal.pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}`,
          14,
          altura - 8
        );
        doc.text(`Página ${paginaAtual} de ${totalPaginas}`, largura - 14, altura - 8, {
          align: 'right',
        });
      },
    });

    return doc;
  }

  private dataPadraoDoMes(ano: number, mes: number): string {
    const mesPad = String(mes).padStart(2, '0');
    const dia =
      ano === this.hoje.getFullYear() && mes === this.hoje.getMonth() + 1
        ? String(this.hoje.getDate()).padStart(2, '0')
        : '01';
    return `${ano}-${mesPad}-${dia}`;
  }

  private ajustarDataFormularioParaMesSelecionado(): void {
    if (this.editandoId()) {
      return;
    }
    this.form.controls.data.setValue(
      this.dataPadraoDoMes(this.anoSelecionado(), this.mesSelecionado())
    );
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
