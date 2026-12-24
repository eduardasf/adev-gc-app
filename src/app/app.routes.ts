import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio.component';
import { AnonimoComponent } from './layout/anonimo/anonimo.component/anonimo.component';
import { SobreComponent } from './components/sobre/sobre.component';
import { EventosComponent } from './components/eventos/eventos.component';
import { MinisteriosComponent } from './components/ministerios/ministerios.component';
import { ContribuaComponent } from './components/contribua/contribua.component';
import { ContatoComponent } from './components/contato/contato.component';
import { LoginComponent } from './components/admin/login/login.component';
import { PainelComponent } from './components/admin/painel/painel.component';
import { AdminLayoutComponent } from './layout/admin/admin-layout.component';
import { EventosAdminComponent } from './components/admin/eventos-admin/eventos-admin.component';
import { InformacoesAdminComponent } from './components/admin/informacoes-admin/informacoes-admin.component';
import { RedesSociaisAdminComponent } from './components/admin/redes-sociais-admin/redes-sociais-admin.component';
import { MinisteriosAdminComponent } from './components/admin/ministerios-admin/ministerios-admin.component';
import { PessoasAdminComponent } from './components/admin/pessoas-admin/pessoas-admin.component';
import { UsuariosAdminComponent } from './components/admin/usuarios-admin/usuarios-admin.component';
import { AlterarSenhaComponent } from './components/admin/alterar-senha/alterar-senha.component';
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
    component: LoginComponent,
    canActivate: [guestGuard],
    title: 'Login Administrativo | ADEV Grande Colorado',
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: PainelComponent,
        pathMatch: 'full',
        title: 'Dashboard | Administração ADEV',
      },
      {
        path: 'eventos',
        component: EventosAdminComponent,
        canActivate: [permissaoGuard('eventos')],
        title: 'Eventos e Horários | Administração ADEV',
      },
      {
        path: 'informacoes',
        component: InformacoesAdminComponent,
        canActivate: [permissaoGuard('informacoes')],
        title: 'Informações da Igreja | Administração ADEV',
      },
      {
        path: 'redes-sociais',
        component: RedesSociaisAdminComponent,
        canActivate: [permissaoGuard('redes-sociais')],
        title: 'Redes Sociais | Administração ADEV',
      },
      {
        path: 'ministerios',
        component: MinisteriosAdminComponent,
        canActivate: [permissaoGuard('ministerios')],
        title: 'Ministérios | Administração ADEV',
      },
      {
        path: 'pessoas',
        component: PessoasAdminComponent,
        canActivate: [permissaoGuard('pessoas')],
        title: 'Pessoas da Igreja | Administração ADEV',
      },
      {
        path: 'usuarios',
        component: UsuariosAdminComponent,
        canActivate: [adminOnlyGuard],
        title: 'Usuários e Permissões | Administração ADEV',
      },
      {
        path: 'alterar-senha',
        component: AlterarSenhaComponent,
        title: 'Alterar Senha | Administração ADEV',
      },
    ],
  },
];
