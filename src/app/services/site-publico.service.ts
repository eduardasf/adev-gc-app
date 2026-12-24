import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { SitePublicoResponse } from '../models/admin.models';

@Injectable({
  providedIn: 'root',
})
export class SitePublicoService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/publico/site`;

  private _dados = signal<SitePublicoResponse | null>(null);
  private _carregado = false;

  readonly dados = this._dados.asReadonly();

  carregar(forcar = false): void {
    if (this._carregado && !forcar) {
      return;
    }

    this.http
      .get<SitePublicoResponse>(this.apiUrl)
      .pipe(
        tap((res) => {
          this._dados.set(res);
          this._carregado = true;
        })
      )
      .subscribe({
        error: () => {
          // Mantém fallback local nos componentes caso a API esteja offline
        },
      });
  }
}
