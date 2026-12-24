import { Component, computed, effect, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SitePublicoService } from '../../services/site-publico.service';

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.scss'
})
export class ContatoComponent implements OnInit {
  private sitePublicoService = inject(SitePublicoService);

  whatsappNumero = environment.whatsappNumero;
  whatsappFormatado = '(61) 9 9606-8505';
  whatsappMensagemOracao = environment.whatsappMensagemOracao;
  telefoneFixo = '556134535404';
  telefoneFixoFormatado = '(61) 3453-5404';
  localizacaoNome = 'ADEVGC - Assembleia de Deus';
  localizacaoCidade = 'Grande Colorado, Sobradinho – DF';
  instagramUrl = 'https://www.instagram.com/adevgrandecolorado/';
  youtubeUrl = 'https://www.youtube.com/@AdevGrandeColorado/videos';
  mapsUrl = 'https://maps.app.goo.gl/WzZqagbht1sHD5tr6';

  redesSociais = computed(() => this.sitePublicoService.dados()?.redesSociais ?? []);

  constructor() {
    effect(() => {
      const info = this.sitePublicoService.dados()?.informacoes;
      if (!info) return;

      this.whatsappNumero = info.whatsappNumero;
      this.whatsappFormatado = info.whatsappFormatado;
      this.whatsappMensagemOracao = info.whatsappMensagemOracao;
      this.telefoneFixo = info.telefoneFixo;
      this.telefoneFixoFormatado = info.telefoneFixoFormatado;
      this.localizacaoNome = info.localizacaoNome;
      this.localizacaoCidade = info.localizacaoCidade;
      this.mapsUrl = info.mapsUrl;
    });
  }

  ngOnInit(): void {
    this.sitePublicoService.carregar();
  }

  abrirWhatsApp(): void {
    const url = `https://wa.me/${this.whatsappNumero}?text=${encodeURIComponent(this.whatsappMensagemOracao)}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
