import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import {
  AnotacaoCalendarioDto,
  AtualizarUsuarioRequest,
  AvisoDto,
  CriarUsuarioRequest,
  EscalaItemDto,
  EventoDto,
  InformacaoIgrejaDto,
  IrmaoIgrejaDto,
  LogAuditoriaDto,
  MembroEquipeDto,
  MembroEscalaResumoDto,
  MinisterioDto,
  MinisterioSecretariaDto,
  RedeSocialDto,
  SalvarAnotacaoCalendarioRequest,
  SalvarAvisoRequest,
  SalvarEscalaItemRequest,
  SalvarEventoRequest,
  SalvarIrmaoIgrejaRequest,
  SalvarMembroEquipeRequest,
  SalvarMembrosMinisterioRequest,
  SalvarMinisterioRequest,
  SalvarRedeSocialRequest,
  UsuarioAdminDto,
  VincularMembroMinisterioRequest,
} from '@models/admin.models';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // Eventos e Horários
  listarEventos(): Observable<EventoDto[]> {
    return this.http.get<EventoDto[]>(`${this.api}/eventos`);
  }
  criarEvento(dados: SalvarEventoRequest): Observable<EventoDto> {
    return this.http.post<EventoDto>(`${this.api}/eventos`, dados);
  }
  atualizarEvento(id: string, dados: SalvarEventoRequest): Observable<EventoDto> {
    return this.http.put<EventoDto>(`${this.api}/eventos/${id}`, dados);
  }
  removerEvento(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/eventos/${id}`);
  }

  // Avisos da Página Inicial
  listarAvisos(): Observable<AvisoDto[]> {
    return this.http.get<AvisoDto[]>(`${this.api}/avisos`);
  }
  criarAviso(dados: SalvarAvisoRequest): Observable<AvisoDto> {
    return this.http.post<AvisoDto>(`${this.api}/avisos`, dados);
  }
  atualizarAviso(id: string, dados: SalvarAvisoRequest): Observable<AvisoDto> {
    return this.http.put<AvisoDto>(`${this.api}/avisos/${id}`, dados);
  }
  removerAviso(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/avisos/${id}`);
  }

  // Informações da Igreja (Sobre, Localização, Contato, Contribua)
  obterInformacoes(): Observable<InformacaoIgrejaDto> {
    return this.http.get<InformacaoIgrejaDto>(`${this.api}/informacoesigreja`);
  }
  atualizarInformacoes(
    dados: InformacaoIgrejaDto & {
      senhaConfirmacao?: string;
      secao?: 'contatos' | 'sobre' | 'pix' | 'aviso';
      publicar?: boolean;
    }
  ): Observable<InformacaoIgrejaDto> {
    return this.http.put<InformacaoIgrejaDto>(`${this.api}/informacoesigreja`, dados);
  }
  descartarRascunhoInformacoes(secao: 'contatos' | 'sobre'): Observable<InformacaoIgrejaDto> {
    return this.http.post<InformacaoIgrejaDto>(
      `${this.api}/informacoesigreja/descartar-rascunho?secao=${secao}`,
      {}
    );
  }
  restaurarAnteriorInformacoes(secao: 'contatos' | 'sobre'): Observable<InformacaoIgrejaDto> {
    return this.http.post<InformacaoIgrejaDto>(
      `${this.api}/informacoesigreja/restaurar-anterior?secao=${secao}`,
      {}
    );
  }

  // Redes Sociais
  listarRedesSociais(): Observable<RedeSocialDto[]> {
    return this.http.get<RedeSocialDto[]>(`${this.api}/redessociais`);
  }
  criarRedeSocial(dados: SalvarRedeSocialRequest): Observable<RedeSocialDto> {
    return this.http.post<RedeSocialDto>(`${this.api}/redessociais`, dados);
  }
  atualizarRedeSocial(id: string, dados: SalvarRedeSocialRequest): Observable<RedeSocialDto> {
    return this.http.put<RedeSocialDto>(`${this.api}/redessociais/${id}`, dados);
  }
  removerRedeSocial(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/redessociais/${id}`);
  }

  // Ministérios
  listarMinisterios(): Observable<MinisterioDto[]> {
    return this.http.get<MinisterioDto[]>(`${this.api}/ministerios`);
  }
  criarMinisterio(dados: SalvarMinisterioRequest): Observable<MinisterioDto> {
    return this.http.post<MinisterioDto>(`${this.api}/ministerios`, dados);
  }
  atualizarMinisterio(id: string, dados: SalvarMinisterioRequest): Observable<MinisterioDto> {
    return this.http.put<MinisterioDto>(`${this.api}/ministerios/${id}`, dados);
  }
  removerMinisterio(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/ministerios/${id}`);
  }
  listarMinisteriosSecretaria(): Observable<MinisterioSecretariaDto[]> {
    return this.http.get<MinisterioSecretariaDto[]>(`${this.api}/ministerios/secretaria`);
  }
  vincularMembroMinisterio(
    ministerioId: string,
    dados: VincularMembroMinisterioRequest
  ): Observable<void> {
    return this.http.post<void>(`${this.api}/ministerios/${ministerioId}/membros`, dados);
  }
  desvincularMembroMinisterio(ministerioId: string, irmaoId: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/ministerios/${ministerioId}/membros/${irmaoId}`);
  }
  salvarMembrosMinisterio(
    ministerioId: string,
    dados: SalvarMembrosMinisterioRequest
  ): Observable<void> {
    return this.http.put<void>(`${this.api}/ministerios/${ministerioId}/membros`, dados);
  }

  // Pessoas da Igreja
  listarMembrosEquipe(): Observable<MembroEquipeDto[]> {
    return this.http.get<MembroEquipeDto[]>(`${this.api}/membrosequipe`);
  }
  criarMembroEquipe(dados: SalvarMembroEquipeRequest): Observable<MembroEquipeDto> {
    return this.http.post<MembroEquipeDto>(`${this.api}/membrosequipe`, dados);
  }
  atualizarMembroEquipe(id: string, dados: SalvarMembroEquipeRequest): Observable<MembroEquipeDto> {
    return this.http.put<MembroEquipeDto>(`${this.api}/membrosequipe/${id}`, dados);
  }
  removerMembroEquipe(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/membrosequipe/${id}`);
  }

  // Calendário Administrativo (Anotações Internas)
  listarAnotacoesCalendario(ano: number, mes: number): Observable<AnotacaoCalendarioDto[]> {
    return this.http.get<AnotacaoCalendarioDto[]>(
      `${this.api}/anotacoescalendario?ano=${ano}&mes=${mes}`
    );
  }
  criarAnotacaoCalendario(dados: SalvarAnotacaoCalendarioRequest): Observable<AnotacaoCalendarioDto> {
    return this.http.post<AnotacaoCalendarioDto>(`${this.api}/anotacoescalendario`, dados);
  }
  atualizarAnotacaoCalendario(
    id: string,
    dados: SalvarAnotacaoCalendarioRequest
  ): Observable<AnotacaoCalendarioDto> {
    return this.http.put<AnotacaoCalendarioDto>(`${this.api}/anotacoescalendario/${id}`, dados);
  }
  removerAnotacaoCalendario(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/anotacoescalendario/${id}`);
  }

  // Usuários (Apenas Administrador)
  listarUsuarios(): Observable<UsuarioAdminDto[]> {
    return this.http.get<UsuarioAdminDto[]>(`${this.api}/usuarios`);
  }
  criarUsuario(dados: CriarUsuarioRequest): Observable<UsuarioAdminDto> {
    return this.http.post<UsuarioAdminDto>(`${this.api}/usuarios`, dados);
  }
  atualizarUsuario(id: string, dados: AtualizarUsuarioRequest): Observable<UsuarioAdminDto> {
    return this.http.put<UsuarioAdminDto>(`${this.api}/usuarios/${id}`, dados);
  }
  alternarStatusUsuario(id: string): Observable<UsuarioAdminDto> {
    return this.http.patch<UsuarioAdminDto>(`${this.api}/usuarios/${id}/status`, {});
  }

  // Irmãos da Igreja
  listarIrmaos(): Observable<IrmaoIgrejaDto[]> {
    return this.http.get<IrmaoIgrejaDto[]>(`${this.api}/irmaosigreja`);
  }

  criarIrmao(dados: SalvarIrmaoIgrejaRequest): Observable<IrmaoIgrejaDto> {
    return this.http.post<IrmaoIgrejaDto>(`${this.api}/irmaosigreja`, dados);
  }

  atualizarIrmao(id: string, dados: SalvarIrmaoIgrejaRequest): Observable<IrmaoIgrejaDto> {
    return this.http.put<IrmaoIgrejaDto>(`${this.api}/irmaosigreja/${id}`, dados);
  }

  removerIrmao(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/irmaosigreja/${id}`);
  }

  // Logs de Auditoria (Apenas Administrador)
  listarLogsAuditoria(
    entidade = '',
    acao = '',
    limite = 100,
    pular = 0,
    dataInicio = '',
    dataFim = ''
  ): Observable<LogAuditoriaDto[]> {
    const params = new URLSearchParams();
    if (entidade) params.set('entidade', entidade);
    if (acao) params.set('acao', acao);
    if (dataInicio) params.set('dataInicio', dataInicio);
    if (dataFim) params.set('dataFim', dataFim);
    params.set('limite', String(limite));
    params.set('pular', String(pular));
    return this.http.get<LogAuditoriaDto[]>(`${this.api}/logsauditoria?${params.toString()}`);
  }

  // Escala Mensal
  listarEscala(ano: number, mes: number): Observable<EscalaItemDto[]> {
    return this.http.get<EscalaItemDto[]>(`${this.api}/escala?ano=${ano}&mes=${mes}`);
  }

  listarMembrosEscala(): Observable<MembroEscalaResumoDto[]> {
    return this.http.get<MembroEscalaResumoDto[]>(`${this.api}/escala/membros`);
  }

  criarItemEscala(req: SalvarEscalaItemRequest): Observable<EscalaItemDto> {
    return this.http.post<EscalaItemDto>(`${this.api}/escala`, req);
  }

  atualizarItemEscala(id: string, req: SalvarEscalaItemRequest): Observable<EscalaItemDto> {
    return this.http.put<EscalaItemDto>(`${this.api}/escala/${id}`, req);
  }

  removerItemEscala(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/escala/${id}`);
  }

  removerEscalaMes(ano: number, mes: number): Observable<{ removidos: number }> {
    return this.http.delete<{ removidos: number }>(`${this.api}/escala/mes?ano=${ano}&mes=${mes}`);
  }
}
