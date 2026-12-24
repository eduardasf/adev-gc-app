import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AnotacaoCalendarioDto,
  AtualizarUsuarioRequest,
  CriarUsuarioRequest,
  EventoDto,
  InformacaoIgrejaDto,
  LogAuditoriaDto,
  MembroEquipeDto,
  MinisterioDto,
  RedeSocialDto,
  SalvarAnotacaoCalendarioRequest,
  SalvarEventoRequest,
  SalvarMembroEquipeRequest,
  SalvarMinisterioRequest,
  SalvarRedeSocialRequest,
  UsuarioAdminDto,
} from '../models/admin.models';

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

  // Informações da Igreja (Sobre, Localização, Contato, Contribua)
  obterInformacoes(): Observable<InformacaoIgrejaDto> {
    return this.http.get<InformacaoIgrejaDto>(`${this.api}/informacoesigreja`);
  }
  atualizarInformacoes(dados: InformacaoIgrejaDto): Observable<InformacaoIgrejaDto> {
    return this.http.put<InformacaoIgrejaDto>(`${this.api}/informacoesigreja`, dados);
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

  // Logs de Auditoria (Apenas Administrador)
  listarLogsAuditoria(entidade = '', acao = '', limite = 100): Observable<LogAuditoriaDto[]> {
    const params = new URLSearchParams();
    if (entidade) params.set('entidade', entidade);
    if (acao) params.set('acao', acao);
    params.set('limite', String(limite));
    return this.http.get<LogAuditoriaDto[]>(`${this.api}/logsauditoria?${params.toString()}`);
  }
}
