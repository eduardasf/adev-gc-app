import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio.component';
import { AnonimoComponent } from './layout/anonimo/anonimo.component/anonimo.component';
import { SobreComponent } from './components/sobre/sobre.component';
import { EventosComponent } from './components/eventos/eventos.component';
import { MinisteriosComponent } from './components/ministerios/ministerios.component';
import { ContribuaComponent } from './components/contribua/contribua.component';
import { ContatoComponent } from './components/contato/contato.component';
import { adminOnlyGuard, authGuard, guestGuard, permissaoGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: AnonimoComponent,
    children: [
      {
        path: '',
        component: InicioComponent,
        pathMatch: 'full',
        title: 'ADEV Grande Colorado | Igreja Assembleia de Deus em Sobradinho - DF',
      },
      {
        path: 'sobre',
        component: SobreComponent,
        title: 'Sobre Nós | ADEV Grande Colorado',
      },
      {
        path: 'eventos',
        component: EventosComponent,
        title: 'Horários de Culto e Eventos | ADEV Grande Colorado',
      },
      {
        path: 'ministerios',
        component: MinisteriosComponent,
        title: 'Ministérios | ADEV Grande Colorado',
      },
      {
        path: 'contribua',
        component: ContribuaComponent,
        title: 'Contribua (Dízimos, Ofertas e Doações) | ADEV Grande Colorado',
      },
      {
        path: 'contato',
        component: ContatoComponent,
        title: 'Contato e Localização | ADEV Grande Colorado',
      },
    ],
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./components/admin/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
    title: 'Login Administrativo | ADEV Grande Colorado',
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./layout/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/admin/painel/painel.component').then((m) => m.PainelComponent),
        pathMatch: 'full',
        title: 'Painel | Administração ADEV',
      },
      {
        path: 'eventos',
        loadComponent: () =>
          import('./components/admin/eventos-admin/eventos-admin.component').then(
            (m) => m.EventosAdminComponent
          ),
        canActivate: [permissaoGuard('eventos')],
        title: 'Agenda e Eventos | Administração ADEV',
      },
      {
        path: 'informacoes',
        loadComponent: () =>
          import('./components/admin/informacoes-admin/informacoes-admin.component').then(
            (m) => m.InformacoesAdminComponent
          ),
        canActivate: [permissaoGuard('informacoes')],
        title: 'Sobre e Contatos | Administração ADEV',
      },
      {
        path: 'avisos',
        loadComponent: () =>
          import('./components/admin/avisos-admin/avisos-admin.component').then(
            (m) => m.AvisosAdminComponent
          ),
        canActivate: [permissaoGuard('avisos')],
        title: 'Avisos | Administração ADEV',
      },
      {
        path: 'pix',
        loadComponent: () =>
          import('./components/admin/pix-admin/pix-admin.component').then(
            (m) => m.PixAdminComponent
          ),
        canActivate: [permissaoGuard('pix')],
        title: 'Dados do Pix e Conta | Administração ADEV',
      },
      {
        path: 'redes-sociais',
        loadComponent: () =>
          import('./components/admin/redes-sociais-admin/redes-sociais-admin.component').then(
            (m) => m.RedesSociaisAdminComponent
          ),
        canActivate: [permissaoGuard('redes-sociais')],
        title: 'Redes Sociais | Administração ADEV',
      },
      {
        path: 'ministerios',
        loadComponent: () =>
          import('./components/admin/ministerios-admin/ministerios-admin.component').then(
            (m) => m.MinisteriosAdminComponent
          ),
        canActivate: [permissaoGuard('ministerios')],
        title: 'Ministérios | Administração ADEV',
      },
      {
        path: 'pessoas',
        loadComponent: () =>
          import('./components/admin/pessoas-admin/pessoas-admin.component').then(
            (m) => m.PessoasAdminComponent
          ),
        canActivate: [permissaoGuard('pessoas')],
        title: 'Equipe | Administração ADEV',
      },
      {
        path: 'irmaos',
        loadComponent: () =>
          import('./components/admin/irmaos-admin/irmaos-admin.component').then(
            (m) => m.IrmaosAdminComponent
          ),
        canActivate: [permissaoGuard('irmaos')],
        title: 'Membros | Administração ADEV',
      },
      {
        path: 'secretaria-ministerios',
        loadComponent: () =>
          import('./components/admin/secretaria-ministerios/secretaria-ministerios.component').then(
            (m) => m.SecretariaMinisteriosComponent
          ),
        canActivate: [permissaoGuard('secretaria-ministerios')],
        title: 'Equipes dos Ministérios | Administração ADEV',
      },
      {
        path: 'escala',
        loadComponent: () =>
          import('./components/admin/escala-admin/escala-admin.component').then(
            (m) => m.EscalaAdminComponent
          ),
        canActivate: [permissaoGuard('escala')],
        title: 'Escala Mensal | Administração ADEV',
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./components/admin/usuarios-admin/usuarios-admin.component').then(
            (m) => m.UsuariosAdminComponent
          ),
        canActivate: [adminOnlyGuard],
        title: 'Usuários e Acessos | Administração ADEV',
      },
      {
        path: 'logs',
        loadComponent: () =>
          import('./components/admin/logs-admin/logs-admin.component').then(
            (m) => m.LogsAdminComponent
          ),
        canActivate: [permissaoGuard('logs')],
        title: 'Histórico de Ações | Administração ADEV',
      },
      {
        path: 'alterar-senha',
        loadComponent: () =>
          import('./components/admin/alterar-senha/alterar-senha.component').then(
            (m) => m.AlterarSenhaComponent
          ),
        title: 'Alterar Senha | Administração ADEV',
      },
    ],
  },
];
