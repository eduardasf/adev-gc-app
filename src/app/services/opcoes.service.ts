import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '@env/environment';
import { OpcoesSistemaResponse } from '@models/admin.models';

@Injectable({
  providedIn: 'root',
})
export class OpcoesService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/opcoes`;

  private _opcoes = signal<OpcoesSistemaResponse | null>(null);
  private _carregado = false;

  readonly opcoes = this._opcoes.asReadonly();
  readonly tiposChavePix = computed(() => this._opcoes()?.tiposChavePix ?? []);
  readonly tiposEvento = computed(() => this._opcoes()?.tiposEvento ?? []);
  readonly categoriasMinisterio = computed(() => this._opcoes()?.categoriasMinisterio ?? []);
  readonly perfisUsuario = computed(() => this._opcoes()?.perfisUsuario ?? []);
  readonly iconesRedesSociais = computed(() => this._opcoes()?.iconesRedesSociais ?? []);
  readonly iconesMinisterios = computed(() => this._opcoes()?.iconesMinisterios ?? []);
  readonly coresCalendario = computed(() => this._opcoes()?.coresCalendario ?? []);
  readonly modulosPermissao = computed(() => this._opcoes()?.modulosPermissao ?? []);
  readonly entidadesAuditoria = computed(() => this._opcoes()?.entidadesAuditoria ?? []);
  readonly acoesAuditoria = computed(() => this._opcoes()?.acoesAuditoria ?? []);
  readonly mesesAno = computed(() => this._opcoes()?.mesesAno ?? []);
  readonly tamanhosPagina = computed(() => this._opcoes()?.tamanhosPagina ?? []);

  obterLabelModulo(chave: string, fallback: string): string {
    return this.modulosPermissao().find((m) => m.valor === chave)?.label ?? fallback;
  }

  carregar(forcar = false): void {
    if (this._carregado && !forcar) {
      return;
    }

    this.http
      .get<OpcoesSistemaResponse>(this.apiUrl)
      .pipe(
        tap((res) => {
          this._opcoes.set(res);
          this._carregado = true;
        })
      )
      .subscribe();
  }
}
