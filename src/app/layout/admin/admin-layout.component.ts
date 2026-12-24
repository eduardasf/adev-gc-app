import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface MenuItemAdmin {
  rota: string;
  label: string;
  icone: string;
  exato?: boolean;
  modulo?: string;
  apenasAdmin?: boolean;
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  sidebarAberta = signal(false);

  private readonly todosItens: MenuItemAdmin[] = [
    { rota: '/admin', label: 'Dashboard', icone: 'fa-solid fa-gauge-high', exato: true },
    { rota: '/admin/eventos', label: 'Eventos e Horários', icone: 'fa-solid fa-calendar-days', modulo: 'eventos' },
    { rota: '/admin/informacoes', label: 'Informações da Igreja', icone: 'fa-solid fa-church', modulo: 'informacoes' },
    { rota: '/admin/redes-sociais', label: 'Redes Sociais', icone: 'fa-solid fa-share-nodes', modulo: 'redes-sociais' },
    { rota: '/admin/ministerios', label: 'Ministérios', icone: 'fa-solid fa-hands-praying', modulo: 'ministerios' },
    { rota: '/admin/pessoas', label: 'Pessoas da Igreja', icone: 'fa-solid fa-users', modulo: 'pessoas' },
    { rota: '/admin/usuarios', label: 'Usuários e Permissões', icone: 'fa-solid fa-user-shield', apenasAdmin: true },
    { rota: '/admin/alterar-senha', label: 'Alterar Minha Senha', icone: 'fa-solid fa-key' },
  ];

  itensVisiveis = computed(() =>
    this.todosItens.filter((item) => {
      if (item.apenasAdmin) {
        return this.authService.ehAdministrador();
      }
      if (item.modulo) {
        return this.authService.temPermissao(item.modulo);
      }
      return true;
    })
  );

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
