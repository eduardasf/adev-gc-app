import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@services/auth.service';
import { OpcoesService } from '@services/opcoes.service';

interface MenuItemAdmin {
  rota: string;
  label: string;
  icone: string;
  grupo: 'principal' | 'conteudo' | 'secretaria' | 'sistema';
  exato?: boolean;
  modulo?: string;
  modulos?: string[];
  apenasAdmin?: boolean;
}

@Component({
    selector: 'app-admin-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './admin-layout.component.html',
    styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  private readonly temaStorageKey = 'adev-admin-theme';

  authService = inject(AuthService);
  private opcoesService = inject(OpcoesService);
  private router = inject(Router);
  sidebarAberta = signal(false);
  temaEscuro = signal(false);
  gruposAbertos = signal<Record<MenuItemAdmin['grupo'], boolean>>({
    principal: true,
    conteudo: false,
    secretaria: false,
    sistema: false,
  });

  ngOnInit(): void {
    this.opcoesService.carregar();
    const rotaAtual = this.router.url.split('?')[0];
    const itemAtivo = this.todosItens.find((item) =>
      item.exato ? rotaAtual === item.rota : rotaAtual.startsWith(item.rota)
    );
    if (itemAtivo) {
      this.gruposAbertos.update((atual) => ({ ...atual, [itemAtivo.grupo]: true }));
    }
    if (typeof window !== 'undefined') {
      const salvo = window.localStorage.getItem(this.temaStorageKey) === 'dark';
      this.temaEscuro.set(salvo);
      document.body.classList.toggle('admin-dark-body', salvo);
    }
  }

  alternarGrupo(grupo: MenuItemAdmin['grupo']): void {
    this.gruposAbertos.update((atual) => ({ ...atual, [grupo]: !atual[grupo] }));
  }

  grupoAberto(grupo: MenuItemAdmin['grupo']): boolean {
    return this.gruposAbertos()[grupo];
  }

  ngOnDestroy(): void {
    if (typeof document !== 'undefined') {
      document.body.classList.remove('admin-dark-body');
    }
  }

  alternarTema(): void {
    const proximo = !this.temaEscuro();
    this.temaEscuro.set(proximo);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(this.temaStorageKey, proximo ? 'dark' : 'light');
      document.body.classList.toggle('admin-dark-body', proximo);
    }
  }

  private readonly todosItens: MenuItemAdmin[] = [
    { rota: '/admin', label: 'Painel', icone: 'fa-solid fa-house', grupo: 'principal', exato: true },
    { rota: '/admin/eventos', label: 'Agenda e Eventos', icone: 'fa-solid fa-calendar-days', grupo: 'conteudo', modulo: 'eventos' },
    { rota: '/admin/avisos', label: 'Avisos', icone: 'fa-solid fa-bullhorn', grupo: 'conteudo', modulo: 'avisos' },
    { rota: '/admin/informacoes', label: 'Sobre e Contatos', icone: 'fa-solid fa-church', grupo: 'conteudo', modulo: 'informacoes' },
    { rota: '/admin/pix', label: 'Dados do Pix e Conta', icone: 'fa-brands fa-pix', grupo: 'conteudo', modulo: 'pix' },
    { rota: '/admin/redes-sociais', label: 'Redes Sociais', icone: 'fa-solid fa-share-nodes', grupo: 'conteudo', modulo: 'redes-sociais' },
    { rota: '/admin/ministerios', label: 'Ministérios', icone: 'fa-solid fa-hands-praying', grupo: 'conteudo', modulo: 'ministerios' },
    { rota: '/admin/pessoas', label: 'Equipe', icone: 'fa-solid fa-users', grupo: 'conteudo', modulo: 'pessoas' },
    { rota: '/admin/irmaos', label: 'Membros', icone: 'fa-solid fa-address-book', grupo: 'secretaria', modulo: 'irmaos' },
    { rota: '/admin/secretaria-ministerios', label: 'Equipes dos Ministérios', icone: 'fa-solid fa-people-group', grupo: 'secretaria', modulo: 'secretaria-ministerios' },
    { rota: '/admin/escala', label: 'Escala Mensal', icone: 'fa-solid fa-clipboard-list', grupo: 'secretaria', modulo: 'escala' },
    { rota: '/admin/usuarios', label: 'Usuários e Acessos', icone: 'fa-solid fa-user-shield', grupo: 'sistema', apenasAdmin: true },
    { rota: '/admin/logs', label: 'Histórico de Ações', icone: 'fa-solid fa-clock-rotate-left', grupo: 'sistema', modulo: 'logs' },
    { rota: '/admin/alterar-senha', label: 'Minha Senha', icone: 'fa-solid fa-key', grupo: 'sistema' },
  ];

  private filtrar(grupo: MenuItemAdmin['grupo']) {
    return this.todosItens
      .filter((item) => {
        if (item.grupo !== grupo) return false;
        if (item.apenasAdmin) return this.authService.ehAdministrador();
        if (item.modulos?.length) return item.modulos.some((m) => this.authService.temPermissao(m));
        if (item.modulo) return this.authService.temPermissao(item.modulo);
        return true;
      })
      .map((item) =>
        item.modulo
          ? { ...item, label: this.opcoesService.obterLabelModulo(item.modulo, item.label) }
          : item
      );
  }

  itensPrincipal = computed(() => this.filtrar('principal'));
  itensConteudo = computed(() => this.filtrar('conteudo'));
  itensSecretaria = computed(() => this.filtrar('secretaria'));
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
