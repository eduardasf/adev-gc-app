import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IrmaoIgrejaDto, MinisterioDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';
import { ConfirmModalComponent } from '@shared/confirm-modal/confirm-modal.component';
import { formatarTelefone, paraNumeroComDdi55 } from '@shared/utils/telefone.utils';

@Component({
  selector: 'app-irmaos-admin',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    AdevSelectComponent,
    AdevDatePickerComponent,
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
  ministerioFiltro = signal<string>('');
  statusFiltro = signal<'todos' | 'ativos' | 'inativos'>('todos');

  itensPorPagina = signal(10);
  paginaAtual = signal(1);
  ordenarPor = signal<'nome' | 'telefone' | 'dataNascimento' | 'ativo'>('nome');
  ordenarDirecao = signal<'asc' | 'desc'>('asc');

  modalAberto = signal(false);
  modalAniversariantesAberto = signal(false);
  aniversariantesSemanaModal = signal<Array<{ id: string; nome: string; dataFormatada: string; ordemDia: number }>>([]);
  aniversariantesSelecionados = signal<string[]>([]);
  editandoId = signal<string | null>(null);
  salvando = signal(false);
  gerandoAvisoAniversariantes = signal(false);
  itemParaExcluir = signal<IrmaoIgrejaDto | null>(null);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  readonly mesAtual = new Date().getMonth() + 1;

  opcoesMinisteriosFiltro = computed(() => [
    { valor: '', label: 'Todos os ministérios' },
    { valor: 'sem-ministerio', label: 'Sem ministério' },
    ...this.ministeriosDisponiveis()
      .slice()
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      .map((m) => ({ valor: m.id, label: m.nome })),
  ]);

  irmaosFiltrados = computed(() => {
    const termo = this.termoBusca().trim().toLowerCase();
    const mes = Number(this.mesFiltro()) || 0;
    const ministerioId = this.ministerioFiltro();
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
      const ministeriosItem = item.ministerios ?? [];
      if (ministerioId === 'sem-ministerio' && ministeriosItem.length > 0) {
        return false;
      }
      if (
        ministerioId &&
        ministerioId !== 'sem-ministerio' &&
        !ministeriosItem.some((m) => m.ministerioId === ministerioId)
      ) {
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
      this.ministerioFiltro() !== '' ||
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

  atualizarMinisterioFiltro(ministerioId: string | null): void {
    this.ministerioFiltro.set(ministerioId ?? '');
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
    this.ministerioFiltro.set('');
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

  exportarExcel(): void {
    const dados = this.irmaosOrdenados();
    if (dados.length === 0 || typeof document === 'undefined') {
      return;
    }

    const escaparXml = (valor: string): string =>
      valor
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

    const celula = (valor: string, estilo = 'Body'): string =>
      `<Cell ss:StyleID="${estilo}"><Data ss:Type="String">${escaparXml(valor)}</Data></Cell>`;

    const cabecalho = [
      'Nome',
      'Telefone / WhatsApp',
      'Data de Nascimento',
      'Status',
      'Ministérios',
    ]
      .map((col) => celula(col, 'Header'))
      .join('');

    const linhas = dados
      .map((membro) => {
        const telefone = membro.telefone ? `+55 ${membro.telefone}` : 'Não informado';
        const nascimento = this.formatarDataNascimento(membro.dataNascimento);
        const status = membro.ativo ? 'Ativo' : 'Inativo';
        const ministerios = membro.ministerios?.length
          ? membro.ministerios
              .map((min) => (min.ehLider ? `${min.ministerioNome} (Gestor)` : min.ministerioNome))
              .join(', ')
          : '—';

        return `<Row>${[
          celula(membro.nome),
          celula(telefone),
          celula(nascimento),
          celula(status),
          celula(ministerios),
        ].join('')}</Row>`;
      })
      .join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF" ss:Size="11"/>
   <Interior ss:Color="#1E3A5F" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="Body">
   <Alignment ss:Vertical="Center"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Membros">
  <Table>
   <Column ss:Width="200"/>
   <Column ss:Width="140"/>
   <Column ss:Width="120"/>
   <Column ss:Width="80"/>
   <Column ss:Width="240"/>
   <Row ss:Height="24">${cabecalho}</Row>
   ${linhas}
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const hoje = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `membros-adev-${hoje}.xls`;
    link.click();
    URL.revokeObjectURL(url);
  }

  abrirModalAniversariantes(): void {
    const aniversariantes = this.obterAniversariantesSemana();
    if (aniversariantes.length === 0) {
      this.mostrarFeedback('erro', 'Nenhum membro ativo faz aniversário nesta semana.');
      return;
    }

    this.aniversariantesSemanaModal.set(aniversariantes);
    this.aniversariantesSelecionados.set(aniversariantes.map((a) => a.id));
    this.modalAniversariantesAberto.set(true);
  }

  fecharModalAniversariantes(): void {
    this.modalAniversariantesAberto.set(false);
  }

  alternarAniversariante(id: string): void {
    this.aniversariantesSelecionados.update((atual) =>
      atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]
    );
  }

  alternarTodosAniversariantes(): void {
    const todos = this.aniversariantesSemanaModal();
    if (this.aniversariantesSelecionados().length === todos.length) {
      this.aniversariantesSelecionados.set([]);
    } else {
      this.aniversariantesSelecionados.set(todos.map((a) => a.id));
    }
  }

  async gerarAvisoAniversariantesSemana(): Promise<void> {
    if (typeof document === 'undefined' || this.gerandoAvisoAniversariantes()) {
      return;
    }

    const selecionadosSet = new Set(this.aniversariantesSelecionados());
    const aniversariantes = this.aniversariantesSemanaModal().filter((a) =>
      selecionadosSet.has(a.id)
    );

    if (aniversariantes.length === 0) {
      this.mostrarFeedback('erro', 'Selecione pelo menos um aniversariante.');
      return;
    }

    this.gerandoAvisoAniversariantes.set(true);

    try {
      await Promise.all([
        document.fonts.ready,
        document.fonts.load('700 64px "Poppins"'),
      ]);
      const img = await this.carregarImagem('assets/img/aniversariantes-bg.jpg');

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1600;
      canvas.height = img.naturalHeight || 900;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Contexto 2D indisponível');
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const centroX = canvas.width / 2;
      const escala = canvas.width / 1600;
      const larguraSegura = canvas.width * 0.56;

      // Título principal ajustado à largura segura (sem encostar nos enfeites laterais)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0f3968';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.75)';
      ctx.shadowBlur = 4 * escala;
      ctx.shadowOffsetY = 2 * escala;

      let fonteTitulo = Math.round(72 * escala);
      const minFonteTitulo = Math.round(32 * escala);
      ctx.font = `700 ${fonteTitulo}px "Poppins", sans-serif`;
      while (fonteTitulo > minFonteTitulo && ctx.measureText('Aniversariantes da Semana').width > larguraSegura) {
        fonteTitulo -= 2;
        ctx.font = `700 ${fonteTitulo}px "Poppins", sans-serif`;
      }
      ctx.fillText('Aniversariantes da Semana', centroX, canvas.height * 0.27);

      // Lista de aniversariantes ajustada tanto na largura quanto na altura útil
      const linhasTexto = aniversariantes.map((item) => `${item.dataFormatada} ${item.nome}`);
      const qtd = linhasTexto.length;
      const alturaDisponivel = canvas.height * 0.44;
      let tamanhoFonte = Math.round((qtd <= 4 ? 62 : qtd <= 6 ? 52 : qtd <= 8 ? 44 : 36) * escala);
      const minFonteLinha = Math.round(20 * escala);

      ctx.font = `700 ${tamanhoFonte}px "Poppins", sans-serif`;
      while (tamanhoFonte > minFonteLinha) {
        const maiorLargura = Math.max(...linhasTexto.map((t) => ctx.measureText(t).width));
        const alturaTotal = qtd * tamanhoFonte * 1.42;
        if (maiorLargura <= larguraSegura && alturaTotal <= alturaDisponivel) {
          break;
        }
        tamanhoFonte -= 2;
        ctx.font = `700 ${tamanhoFonte}px "Poppins", sans-serif`;
      }

      const espacoLinha = Math.round(tamanhoFonte * 1.42);
      const blocoAltura = (qtd - 1) * espacoLinha;
      const centroListaY = canvas.height * 0.56;
      const inicioY = centroListaY - blocoAltura / 2;

      ctx.fillStyle = '#335584';
      linhasTexto.forEach((texto, index) => {
        ctx.fillText(texto, centroX, inicioY + index * espacoLinha);
      });

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (!blob) {
        throw new Error('Falha ao gerar imagem');
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const agora = new Date();
      const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
      link.href = url;
      link.download = `aniversariantes-semana-${hoje}.png`;
      link.click();
      URL.revokeObjectURL(url);

      this.fecharModalAniversariantes();
      this.mostrarFeedback(
        'sucesso',
        `Imagem gerada com ${aniversariantes.length} aniversariante(s) da semana!`
      );
    } catch {
      this.mostrarFeedback('erro', 'Não foi possível gerar a imagem de aniversariantes.');
    } finally {
      this.gerandoAvisoAniversariantes.set(false);
    }
  }

  private obterAniversariantesSemana(): Array<{ id: string; nome: string; dataFormatada: string; ordemDia: number }> {
    const agora = new Date();
    const inicioSemana = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - agora.getDay());

    const diasSemana = Array.from({ length: 7 }, (_, idx) => {
      const dt = new Date(inicioSemana.getFullYear(), inicioSemana.getMonth(), inicioSemana.getDate() + idx);
      return {
        ordemDia: idx,
        dia: dt.getDate(),
        mes: dt.getMonth() + 1,
        dataFormatada: `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`,
      };
    });

    const encontrados: Array<{ id: string; nome: string; dataFormatada: string; ordemDia: number }> = [];

    for (const membro of this.irmaos()) {
      if (!membro.ativo || !membro.dataNascimento || membro.dataNascimento.startsWith('1900-01-01')) {
        continue;
      }

      const mes = Number(membro.dataNascimento.slice(5, 7));
      const dia = Number(membro.dataNascimento.slice(8, 10));
      const diaMatch = diasSemana.find((d) => d.dia === dia && d.mes === mes);

      if (diaMatch) {
        encontrados.push({
          id: membro.id,
          nome: membro.nome.trim(),
          dataFormatada: diaMatch.dataFormatada,
          ordemDia: diaMatch.ordemDia,
        });
      }
    }

    return encontrados.sort((a, b) =>
      a.ordemDia !== b.ordemDia
        ? a.ordemDia - b.ordemDia
        : a.nome.localeCompare(b.nome, 'pt-BR')
    );
  }

  private carregarImagem(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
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
