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
import { authGuard, guestGuard } from './guards/auth.guard';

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
    component: PainelComponent,
    canActivate: [authGuard],
    title: 'Painel Administrativo | ADEV Grande Colorado',
  },
];

