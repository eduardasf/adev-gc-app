import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LogAuditoriaDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { OpcoesService } from '@services/opcoes.service';
import { AdevSelectComponent } from '@shared/adev-select/adev-select.component';
import { AdevDatePickerComponent } from '@shared/adev-date-picker/adev-date-picker.component';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

export interface CampoAlterado {
  chave: string;
  rotulo: string;
  antes: string | null;
  depois: string | null;
  mudou: boolean;
}

const CAMPOS_IGNORADOS = new Set(['Id', 'AtualizadoEm', 'DataCriacao', 'DataDesativacao']);

const ROTULOS_CAMPOS: Record<string, string> = {
  Nome: 'Nome',
  Url: 'Link / URL',
  Icone: 'Ícone',
  Ordem: 'Ordem de exibição',
  Ativo: 'Situação',
  Titulo: 'Título',
  Horario: 'Horário',
  Frequencia: 'Frequência / Data',
  DiaSemanaSigla: 'Sigla do dia',
  DataEvento: 'Data do evento',
  Dia: 'Dia',
  Mes: 'Mês',
  Descricao: 'Descrição',
  Destaque: 'Em destaque',
  ExibirNoFooter: 'Exibir no rodapé',
  Tipo: 'Tipo de programação',
  Categoria: 'Categoria',
  CategoriaBadge: 'Rótulo da categoria',
  Encontros: 'Encontros / Horários',
  Lider: 'Líder',
  Cargo: 'Cargo',
  Departamento: 'Departamento',
  FotoUrl: 'Foto',
  Data: 'Data',
  DataNascimento: 'Data de nascimento',
  Telefone: 'Telefone',
  Cor: 'Cor',
  CriadoPorNome: 'Criado por',
  Email: 'E-mail',
  Perfil: 'Perfil de acesso',
  Permissoes: 'Permissões',
  LocalizacaoNome: 'Nome do local',
  LocalizacaoCidade: 'Cidade / Região',
  MapsUrl: 'Link do Google Maps',
  WhatsappFormatado: 'WhatsApp',
  WhatsappNumero: 'WhatsApp (com DDI)',
  WhatsappMensagemOracao: 'Mensagem de oração',
  TelefoneFixoFormatado: 'Telefone fixo',
  TelefoneFixo: 'Telefone fixo (com DDI)',
  SobreTitulo: 'Título (Sobre)',
  SobreSubtitulo: 'Subtítulo (Sobre)',
  SobreHistoriaTitulo: 'Título da história',
  SobreConteudo: 'Texto completo (Sobre)',
  PixChave: 'Chave Pix',
  PixTipoChave: 'Tipo da chave Pix',
  PixBanco: 'Banco',
  PixAgencia: 'Agência',
  PixConta: 'Conta',
  PixTitular: 'Titular da conta',
  Membros: 'Membros da equipe',
  Gestores: 'Gestores / Líderes',
};

@Component({
  selector: 'app-logs-admin',
  imports: [DatePipe, FormsModule, AdevSelectComponent, AdevDatePickerComponent, AdminPageHeaderComponent],
  templateUrl: './logs-admin.component.html',
})
export class LogsAdminComponent implements OnInit {
  private adminService = inject(AdminService);
  opcoesService = inject(OpcoesService);

  logs = signal<LogAuditoriaDto[]>([]);
  carregando = signal(true);
  filtroEntidade = signal('');
  filtroAcao = signal('');
  filtroDataInicio = signal('');
  filtroDataFim = signal('');
  erroPeriodo = signal('');
  ordenarPor = signal<'dataHora' | 'acao' | 'entidade' | 'usuarioNome' | 'resumo'>('dataHora');
  ordenarDirecao = signal<'asc' | 'desc'>('desc');
  itensPorPagina = signal(10);
  paginaAtual = signal(1);
  logSelecionado = signal<LogAuditoriaDto | null>(null);

  logsOrdenados = computed(() => {
    const campo = this.ordenarPor();
    const fator = this.ordenarDirecao() === 'asc' ? 1 : -1;

    return [...this.logs()].sort((a, b) => {
      if (campo === 'acao') {
        return a.acao.localeCompare(b.acao, 'pt-BR') * fator || b.dataHora.localeCompare(a.dataHora);
      }
      if (campo === 'entidade') {
        return a.entidade.localeCompare(b.entidade, 'pt-BR') * fator || b.dataHora.localeCompare(a.dataHora);
      }
      if (campo === 'usuarioNome') {
        return a.usuarioNome.localeCompare(b.usuarioNome, 'pt-BR') * fator || b.dataHora.localeCompare(a.dataHora);
      }
      if (campo === 'resumo') {
        return a.resumo.localeCompare(b.resumo, 'pt-BR') * fator || b.dataHora.localeCompare(a.dataHora);
      }
      return a.dataHora.localeCompare(b.dataHora) * fator;
    });
  });

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.logsOrdenados().length / this.itensPorPagina()))
  );

  logsPaginados = computed(() => {
    const tamanho = this.itensPorPagina();
    const pagina = Math.min(this.paginaAtual(), this.totalPaginas());
    const inicio = (pagina - 1) * tamanho;
    return this.logsOrdenados().slice(inicio, inicio + tamanho);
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

  camposDetalhes = computed<CampoAlterado[]>(() => {
    const log = this.logSelecionado();
    if (!log) return [];

    const antesObj = this.parseJson(log.valoresAntigosJson);
    const depoisObj = this.parseJson(log.valoresNovosJson);

    const chaves = new Set<string>([
      ...Object.keys(antesObj),
      ...Object.keys(depoisObj),
    ]);

    const resultado: CampoAlterado[] = [];

    for (const chave of chaves) {
      if (CAMPOS_IGNORADOS.has(chave) || /(?:Id|Ids)$/.test(chave)) continue;

      const temAntes = chave in antesObj;
      const temDepois = chave in depoisObj;

      const valorAntes = temAntes ? this.formatarValor(chave, antesObj[chave]) : null;
      const valorDepois = temDepois ? this.formatarValor(chave, depoisObj[chave]) : null;
      const mudou = temAntes && temDepois ? valorAntes !== valorDepois : true;

      resultado.push({
        chave,
        rotulo: ROTULOS_CAMPOS[chave] ?? this.formatarNomeCampo(chave),
        antes: valorAntes,
        depois: valorDepois,
        mudou,
      });
    }

    // Quando há comparação (Antes e Depois), mostra primeiro os campos que mudaram
    if (log.valoresAntigosJson && log.valoresNovosJson) {
      const somenteMudados = resultado.filter((c) => c.mudou);
      return somenteMudados.length > 0 ? somenteMudados : resultado;
    }

    return resultado;
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    const inicio = this.filtroDataInicio();
    const fim = this.filtroDataFim();
    if (inicio && fim && fim < inicio) {
      this.erroPeriodo.set('A data final não pode ser menor que a data inicial. Ajuste o período para filtrar.');
      return;
    }
    this.erroPeriodo.set('');

    this.carregando.set(true);
    this.paginaAtual.set(1);
    this.logs.set([]);

    this.adminService
      .listarLogsAuditoria(
        this.filtroEntidade(),
        this.filtroAcao(),
        500,
        0,
        this.obterInicioUtcIso(),
        this.obterFimUtcIso()
      )
      .subscribe({
        next: (lista) => {
          this.logs.set(lista);
          this.carregando.set(false);
        },
        error: () => {
          this.carregando.set(false);
        },
      });
  }

  alternarOrdenacao(campo: 'dataHora' | 'acao' | 'entidade' | 'usuarioNome' | 'resumo'): void {
    if (this.ordenarPor() === campo) {
      this.ordenarDirecao.update((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    } else {
      this.ordenarPor.set(campo);
      this.ordenarDirecao.set(campo === 'dataHora' ? 'desc' : 'asc');
    }
    this.paginaAtual.set(1);
  }

  iconeOrdenacao(campo: 'dataHora' | 'acao' | 'entidade' | 'usuarioNome' | 'resumo'): string {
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

  aoMudarEntidade(valor: string | null): void {
    this.filtroEntidade.set(valor ?? '');
    this.carregar();
  }

  aoMudarAcao(valor: string | null): void {
    this.filtroAcao.set(valor ?? '');
    this.carregar();
  }

  aoMudarDataInicio(valor: string): void {
    this.filtroDataInicio.set(valor ?? '');
    this.carregar();
  }

  aoMudarDataFim(valor: string): void {
    this.filtroDataFim.set(valor ?? '');
    this.carregar();
  }

  limparFiltros(): void {
    this.filtroEntidade.set('');
    this.filtroAcao.set('');
    this.filtroDataInicio.set('');
    this.filtroDataFim.set('');
    this.erroPeriodo.set('');
    this.carregar();
  }

  private obterInicioUtcIso(): string {
    const val = this.filtroDataInicio();
    if (!val) return '';
    const [ano, mes, dia] = val.split('-').map(Number);
    if (!ano || !mes || !dia) return '';
    return new Date(ano, mes - 1, dia, 0, 0, 0, 0).toISOString();
  }

  private obterFimUtcIso(): string {
    const val = this.filtroDataFim();
    if (!val) return '';
    const [ano, mes, dia] = val.split('-').map(Number);
    if (!ano || !mes || !dia) return '';
    return new Date(ano, mes - 1, dia, 23, 59, 59, 999).toISOString();
  }

  corBadgeAcao(acao: string): string {
    switch (acao) {
      case 'Criar':
      case 'Ativar':
        return 'bg-success';
      case 'Excluir':
      case 'Desativar':
        return 'bg-danger';
      case 'Login':
        return 'admin-badge-sky';
      case 'Atualizar':
      case 'AlterarSenha':
        return 'admin-badge-yellow';
      default:
        return 'admin-badge-yellow';
    }
  }

  private parseJson(raw?: string | null): Record<string, unknown> {
    if (!raw) return {};
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  private formatarNomeCampo(chave: string): string {
    return chave.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  private formatarValor(chave: string, valor: unknown): string {
    if (valor === null || valor === undefined || valor === '') {
      return '—';
    }

    if (typeof valor === 'boolean') {
      if (chave === 'Ativo') return valor ? 'Ativo' : 'Inativo';
      return valor ? 'Sim' : 'Não';
    }

    if (chave === 'Tipo') {
      return valor === 1 ? 'Programação Recorrente' : 'Evento Pontual';
    }

    if (chave === 'Categoria') {
      return valor === 1 ? 'Gerações' : 'Ministérios';
    }

    if (Array.isArray(valor)) {
      return valor.length > 0 ? valor.join(', ') : 'Nenhuma';
    }

    const texto = String(valor);
    if (/^\d{4}-\d{2}-\d{2}T/.test(texto)) {
      const data = new Date(texto);
      if (!Number.isNaN(data.getTime())) {
        return data.toLocaleDateString('pt-BR');
      }
    }

    return texto;
  }
}
