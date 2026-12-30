export type TipoEvento = 1 | 2; // 1 = ProgramacaoRecorrente, 2 = EventoPontual
export type CategoriaMinisterio = 1 | 2; // 1 = Geracoes, 2 = Ministerios

export interface EventoDto {
  id: string;
  tipo: TipoEvento;
  titulo: string;
  horario: string;
  frequencia: string;
  diaSemanaSigla?: string | null;
  dataEvento?: string | null;
  dia?: string | null;
  mes?: string | null;
  descricao: string;
  destaque: boolean;
  exibirNoFooter: boolean;
  exibirNosAvisos: boolean;
  ordem: number;
  ativo: boolean;
}

export interface SalvarEventoRequest {
  tipo: TipoEvento;
  titulo: string;
  horario: string;
  frequencia: string;
  diaSemanaSigla?: string | null;
  dataEvento?: string | null;
  dia?: string | null;
  mes?: string | null;
  descricao: string;
  destaque: boolean;
  exibirNoFooter: boolean;
  exibirNosAvisos: boolean;
  ordem: number;
  ativo: boolean;
}

export interface AvisoDto {
  id: string;
  badge: string;
  titulo: string;
  mensagem: string;
  botaoTexto: string;
  botaoLink: string;
  iniciaEm?: string | null;
  expiraEm?: string | null;
  ordem: number;
  ativo: boolean;
}

export interface SalvarAvisoRequest {
  badge: string;
  titulo: string;
  mensagem: string;
  botaoTexto: string;
  botaoLink: string;
  iniciaEm?: string | null;
  expiraEm?: string | null;
  ordem: number;
  ativo: boolean;
}

export interface InformacaoIgrejaDto {
  localizacaoNome: string;
  localizacaoCidade: string;
  mapsUrl: string;
  whatsappNumero: string;
  whatsappFormatado: string;
  whatsappMensagemOracao: string;
  telefoneFixo: string;
  telefoneFixoFormatado: string;
  sobreTitulo: string;
  sobreSubtitulo: string;
  sobreHistoriaTitulo: string;
  sobreConteudo: string;
  pixChave: string;
  pixTipoChave: string;
  pixBanco: string;
  pixAgencia: string;
  pixConta: string;
  pixTitular: string;
  avisoAtivo?: boolean;
  avisoBadge?: string;
  avisoTitulo?: string;
  avisoMensagem?: string;
  avisoBotaoTexto?: string;
  avisoBotaoLink?: string;
  avisoIniciaEm?: string | null;
  avisoExpiraEm?: string | null;
  temRascunhoContatos?: boolean;
  temRascunhoSobre?: boolean;
  temAnteriorContatos?: boolean;
  temAnteriorSobre?: boolean;
  atualizadoEm?: string;
}

export interface RedeSocialDto {
  id: string;
  nome: string;
  url: string;
  icone: string;
  ordem: number;
  ativo: boolean;
}

export interface SalvarRedeSocialRequest {
  nome: string;
  url: string;
  icone: string;
  ordem: number;
  ativo: boolean;
}

export interface MinisterioDto {
  id: string;
  nome: string;
  categoria: CategoriaMinisterio;
  categoriaBadge: string;
  icone: string;
  encontros: string;
  lider: string;
  liderIrmaoIds?: string[];
  descricao: string;
  ordem: number;
  ativo: boolean;
}

export interface SalvarMinisterioRequest {
  nome: string;
  categoria: CategoriaMinisterio;
  categoriaBadge: string;
  icone: string;
  encontros: string;
  lider: string;
  liderIrmaoIds?: string[];
  descricao: string;
  ordem: number;
  ativo: boolean;
}

export interface MembroEquipeDto {
  id: string;
  nome: string;
  cargo: string;
  departamento: string;
  fotoUrl: string;
  descricao: string;
  ordem: number;
  ativo: boolean;
}

export interface SalvarMembroEquipeRequest {
  nome: string;
  cargo: string;
  departamento: string;
  fotoUrl: string;
  descricao: string;
  ordem: number;
  ativo: boolean;
}

export interface AnotacaoCalendarioDto {
  id: string;
  titulo: string;
  descricao: string;
  data: string;
  cor: string;
  criadoPorNome: string;
  criadoEm: string;
}

export interface SalvarAnotacaoCalendarioRequest {
  titulo: string;
  descricao: string;
  data: string;
  cor: string;
}

export interface UsuarioAdminDto {
  id: string;
  nome: string;
  email: string;
  perfil: 'Administrador' | 'Editor';
  permissoes: string[];
  ativo: boolean;
  dataCriacao: string;
  dataDesativacao?: string | null;
}

export interface CriarUsuarioRequest {
  nome: string;
  email: string;
  senha: string;
  perfil: 1 | 2;
  permissoes: string[];
}

export interface AtualizarUsuarioRequest {
  nome: string;
  email: string;
  perfil: 1 | 2;
  permissoes: string[];
}

export interface SitePublicoResponse {
  informacoes: InformacaoIgrejaDto | null;
  avisos: AvisoDto[];
  horariosFixos: EventoDto[];
  horariosFooter: EventoDto[];
  eventosEspeciais: EventoDto[];
  redesSociais: RedeSocialDto[];
  ministerios: MinisterioDto[];
}

export interface LogAuditoriaDto {
  id: string;
  usuarioId?: string | null;
  usuarioNome: string;
  usuarioEmail: string;
  acao: string;
  entidade: string;
  entidadeId?: string | null;
  resumo: string;
  valoresAntigosJson?: string | null;
  valoresNovosJson?: string | null;
  dataHora: string;
}

export interface OpcaoSelect<T = string> {
  valor: T;
  label: string;
}

export interface OpcoesSistemaResponse {
  tiposChavePix: OpcaoSelect<string>[];
  tiposEvento: OpcaoSelect<number>[];
  categoriasMinisterio: OpcaoSelect<number>[];
  perfisUsuario: OpcaoSelect<number>[];
  iconesRedesSociais: OpcaoSelect<string>[];
  iconesMinisterios: OpcaoSelect<string>[];
  coresCalendario: OpcaoSelect<string>[];
  modulosPermissao: OpcaoSelect<string>[];
  entidadesAuditoria: OpcaoSelect<string>[];
  acoesAuditoria: OpcaoSelect<string>[];
  mesesAno: OpcaoSelect<number>[];
  tamanhosPagina: OpcaoSelect<number>[];
}

export interface IrmaoMinisterioResumoDto {
  ministerioId: string;
  ministerioNome: string;
  ehLider: boolean;
}

export interface IrmaoIgrejaDto {
  id: string;
  nome: string;
  telefone: string;
  dataNascimento: string;
  ativo: boolean;
  ministerios?: IrmaoMinisterioResumoDto[];
}

export interface SalvarIrmaoIgrejaRequest {
  nome: string;
  telefone: string;
  dataNascimento: string;
  ativo: boolean;
  ministerioIds?: string[];
}

export interface MembroVinculadoDto {
  irmaoId: string;
  nome: string;
  telefone: string;
  ehLider: boolean;
  ativo: boolean;
}

export interface MinisterioSecretariaDto {
  id: string;
  nome: string;
  categoriaBadge: string;
  icone: string;
  encontros: string;
  lider: string;
  ativo: boolean;
  gestores: MembroVinculadoDto[];
  membros: MembroVinculadoDto[];
}

export interface VincularMembroMinisterioRequest {
  irmaoId: string;
  ehLider: boolean;
}

export interface SalvarMembrosMinisterioRequest {
  membroIds: string[];
  gestorIds: string[];
}

export interface EscalaItemDto {
  id: string;
  ano: number;
  mes: number;
  data: string;
  irmaoIgrejaId: string;
  membroNome: string;
  funcao: string;
  observacao?: string | null;
}

export interface MembroEscalaResumoDto {
  id: string;
  nome: string;
}

export interface SalvarEscalaItemRequest {
  irmaoIgrejaId: string;
  funcao: string;
  data: string;
  observacao?: string | null;
}

export const MODULOS_PERMISSAO = [
  { chave: 'eventos', label: 'Eventos e Horários' },
  { chave: 'avisos', label: 'Avisos' },
  { chave: 'informacoes', label: 'Sobre e Contatos' },
  { chave: 'redes-sociais', label: 'Redes Sociais' },
  { chave: 'ministerios', label: 'Ministérios' },
  { chave: 'pessoas', label: 'Equipe' },
  { chave: 'irmaos', label: 'Membros' },
  { chave: 'secretaria-ministerios', label: 'Equipes dos Ministérios' },
  { chave: 'escala', label: 'Escala Mensal' },
  { chave: 'pix', label: 'Dados do Pix e Conta' },
  { chave: 'logs', label: 'Histórico de Ações' },
] as const;
