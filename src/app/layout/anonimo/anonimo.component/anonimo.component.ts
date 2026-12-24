import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SitePublicoService } from '../../../services/site-publico.service';

export interface NavLink {
  label: string;
  path: string;
  exact?: boolean;
}

@Component({
  selector: 'app-anonimo',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './anonimo.component.html',
  styleUrl: './anonimo.component.scss',
})
export class AnonimoComponent implements OnInit {
  private sitePublicoService = inject(SitePublicoService);

  isMenuOpen = false;
  currentYear: number = new Date().getFullYear();

  dadosSite = this.sitePublicoService.dados;
  redesSociais = computed(() => this.dadosSite()?.redesSociais ?? []);
  horariosFooter = computed(() => this.dadosSite()?.horariosFooter ?? []);
  informacoes = computed(() => this.dadosSite()?.informacoes);

  navLinks: NavLink[] = [
    { label: 'Início', path: '/', exact: true },
    { label: 'Sobre', path: '/sobre' },
    { label: 'Eventos', path: '/eventos' },
    { label: 'Ministérios', path: '/ministerios' },
    { label: 'Contribua', path: '/contribua' },
    { label: 'Contato', path: '/contato' },
  ];

  ngOnInit(): void {
    this.sitePublicoService.carregar();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }
}
