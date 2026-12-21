import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-contato',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './contato.component.html',
  styleUrl: './contato.component.scss'
})
export class ContatoComponent {
  readonly whatsappNumero = environment.whatsappNumero;
  readonly whatsappFormatado = '(61) 9 9606-8505';
  readonly telefoneFixo = '556134535404';
  readonly telefoneFixoFormatado = '(61) 3453-5404';
  readonly instagramUrl = 'https://www.instagram.com/adevgrandecolorado/';
  readonly youtubeUrl = 'https://www.youtube.com/@AdevGrandeColorado/videos';
  readonly mapsUrl = 'https://maps.app.goo.gl/WzZqagbht1sHD5tr6';

  abrirWhatsApp(): void {
    const url = `https://wa.me/${this.whatsappNumero}?text=${encodeURIComponent(environment.whatsappMensagemOracao)}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
