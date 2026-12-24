import { Component, effect, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SitePublicoService } from '../../services/site-publico.service';

@Component({
  selector: 'app-contribua',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './contribua.component.html',
  styleUrl: './contribua.component.scss'
})
export class ContribuaComponent implements OnInit {
  private sitePublicoService = inject(SitePublicoService);
  whatsappNumero = environment.whatsappNumero;

  // Informações do PIX e Conta Bancária (atualizadas automaticamente pela API)
  chavePixEmail = 'grandecoloradoadev@gmail.com';
  tipoChave = 'E-mail';
  banco = 'Sicredi';
  agencia = '3953';
  conta = '60934-1';
  titularConta = 'ADEV - Assembleia de Deus Grande Colorado';

  constructor() {
    effect(() => {
      const info = this.sitePublicoService.dados()?.informacoes;
      if (!info) return;

      this.whatsappNumero = info.whatsappNumero;
      this.chavePixEmail = info.pixChave;
      this.tipoChave = info.pixTipoChave;
      this.banco = info.pixBanco;
      this.agencia = info.pixAgencia;
      this.conta = info.pixConta;
      this.titularConta = info.pixTitular;
    });
  }

  ngOnInit(): void {
    this.sitePublicoService.carregar();
  }

  copiadoPix = false;

  copiarChavePix(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.chavePixEmail).then(() => {
        this.copiadoPix = true;
        setTimeout(() => {
          this.copiadoPix = false;
        }, 3000);
      }).catch(() => {
        // Fallback caso clipboard API falhe
        this.copiadoPix = true;
        setTimeout(() => {
          this.copiadoPix = false;
        }, 3000);
      });
    } else {
      this.copiadoPix = true;
      setTimeout(() => {
        this.copiadoPix = false;
      }, 3000);
    }
  }

  doarAlimentosWhatsApp(): void {
    const mensagem = 'Olá! Gostaria de combinar a entrega de uma doação de alimentos / cesta básica para a Ação Social da ADEV Grande Colorado.';
    const url = `https://wa.me/${this.whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  duvidaTesourariaWhatsApp(): void {
    const mensagem = 'Olá! Gostaria de tirar uma dúvida sobre contribuições e dízimos da ADEV Grande Colorado.';
    const url = `https://wa.me/${this.whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
