import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import {
  AlterarSenhaRequest,
  LoginRequest,
  LoginResponse,
  UsuarioLogado,
} from '@models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = environment.storageKeys.token;
  private readonly USER_KEY = environment.storageKeys.user;

  private _usuarioLogado = signal<UsuarioLogado | null>(this.carregarUsuarioDoStorage());

  readonly usuarioLogado = this._usuarioLogado.asReadonly();
  readonly estaLogado = computed(() => this._usuarioLogado() !== null && !!this.obterToken());
  readonly ehAdministrador = computed(() => this._usuarioLogado()?.perfil === 'Administrador');

  temPermissao(modulo: string): boolean {
    const usuario = this._usuarioLogado();
    if (!usuario) return false;
    if (usuario.perfil === 'Administrador') return true;
    return (usuario.permissoes ?? []).includes(modulo);
  }

  login(dados: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, dados).pipe(
      tap((resposta) => {
        localStorage.setItem(this.TOKEN_KEY, resposta.token);

        const usuario: UsuarioLogado = {
          nome: resposta.nome,
          email: resposta.email,
          perfil: resposta.perfil,
          permissoes: resposta.permissoes ?? [],
        };
        localStorage.setItem(this.USER_KEY, JSON.stringify(usuario));

        this._usuarioLogado.set(usuario);
      })
    );
  }

  alterarSenha(dados: AlterarSenhaRequest): Observable<{ mensagem: string }> {
    return this.http.put<{ mensagem: string }>(`${this.apiUrl}/alterar-senha`, dados);
  }

  atualizarDadosSessao(dados: Partial<UsuarioLogado>): void {
    const atual = this._usuarioLogado();
    if (!atual) return;

    const atualizado: UsuarioLogado = { ...atual, ...dados };
    localStorage.setItem(this.USER_KEY, JSON.stringify(atualizado));
    this._usuarioLogado.set(atualizado);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._usuarioLogado.set(null);
    this.router.navigate(['/admin/login']);
  }

  obterToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private carregarUsuarioDoStorage(): UsuarioLogado | null {
    const json = localStorage.getItem(this.USER_KEY);
    if (!json) return null;

    try {
      return JSON.parse(json) as UsuarioLogado;
    } catch {
      return null;
    }
  }
}
