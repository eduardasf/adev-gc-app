import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OpcoesService } from '../../services/opcoes.service';

interface MenuItemAdmin {
  rota: string;
  label: string;
  icone: string;
  grupo: 'principal' | 'conteudo' | 'sistema';
  exato?: boolean;
  modulo?: string;
  apenasAdmin?: boolean;
}

@Component({
    selector: 'app-admin-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './admin-layout.component.html',
    styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent implements OnInit {
  authService = inject(AuthService);
  private opcoesService = inject(OpcoesService);
  sidebarAberta = signal(false);

  ngOnInit(): void {
    this.opcoesService.carregar();
  }

  private readonly todosItens: MenuItemAdmin[] = [
    { rota: '/admin', label: 'Dashboard', icone: 'fa-solid fa-house', grupo: 'principal', exato: true },
    { rota: '/admin/eventos', label: 'Eventos e Horários', icone: 'fa-solid fa-calendar-days', grupo: 'conteudo', modulo: 'eventos' },
    { rota: '/admin/informacoes', label: 'Igreja, Sobre e Pix', icone: 'fa-solid fa-church', grupo: 'conteudo', modulo: 'informacoes' },
    { rota: '/admin/redes-sociais', label: 'Redes Sociais', icone: 'fa-solid fa-share-nodes', grupo: 'conteudo', modulo: 'redes-sociais' },
    { rota: '/admin/ministerios', label: 'Ministérios', icone: 'fa-solid fa-hands-praying', grupo: 'conteudo', modulo: 'ministerios' },
    { rota: '/admin/pessoas', label: 'Pessoas da Igreja', icone: 'fa-solid fa-users', grupo: 'conteudo', modulo: 'pessoas' },
    { rota: '/admin/usuarios', label: 'Usuários e Permissões', icone: 'fa-solid fa-user-shield', grupo: 'sistema', apenasAdmin: true },
    { rota: '/admin/logs', label: 'Logs de Auditoria', icone: 'fa-solid fa-clock-rotate-left', grupo: 'sistema', modulo: 'logs' },
    { rota: '/admin/alterar-senha', label: 'Alterar Minha Senha', icone: 'fa-solid fa-key', grupo: 'sistema' },
  ];

  private filtrar(grupo: MenuItemAdmin['grupo']) {
    return this.todosItens.filter((item) => {
      if (item.grupo !== grupo) return false;
      if (item.apenasAdmin) return this.authService.ehAdministrador();
      if (item.modulo) return this.authService.temPermissao(item.modulo);
      return true;
    });
  }

  itensPrincipal = computed(() => this.filtrar('principal'));
  itensConteudo = computed(() => this.filtrar('conteudo'));
  itensSistema = computed(() => this.filtrar('sistema'));

  iniciaisUsuario = computed(() => {
    const nome = this.authService.usuarioLogado()?.nome?.trim() ?? 'AD';
    const partes = nome.split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  });

  alternarSidebar(): void {
    this.sidebarAberta.update((v) => !v);
  }

  fecharSidebar(): void {
    this.sidebarAberta.set(false);
  }

  sair(): void {
    this.authService.logout();
  }
}
