import { Component, OnInit, OnDestroy, HostListener, Inject, PLATFORM_ID, inject, computed } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SitePublicoService } from '../../services/site-publico.service';
import { ImageLightboxComponent } from '../../shared/image-lightbox/image-lightbox.component';

export interface SlideIgreja {
  imagem: string;
  tag: string;
  titulo: string;
  descricao: string;
}

export interface MembroEquipe {
  nome: string;
  cargo: string;
  departamento: string;
  foto: string;
  descricao: string;
}

@Component({
  selector: 'app-sobre',
  standalone: true,
  imports: [CommonModule, RouterLink, ImageLightboxComponent],
  templateUrl: './sobre.component.html',
  styleUrl: './sobre.component.scss'
})
export class SobreComponent implements OnInit, OnDestroy {
  // =========================================================================
  // 1. IMAGENS DA IGREJA (SLIDER DO CARD)
  // =========================================================================
  slidesIgreja: SlideIgreja[] = [
    {
      imagem: 'assets/img/igreja.png',
      tag: 'NOSSO TEMPLO',
      titulo: 'ADEV Grande Colorado',
      descricao: 'Há 30 anos, levando a Palavra de Deus à nossa comunidade.'
    },
    {
      imagem: 'assets/img/igreja/louvor.jpg',
      tag: 'LOUVOR',
      titulo: 'Adoração ao Senhor',
      descricao: 'Celebrando a presença de Deus através do louvor e da adoração.'
    },
    {
      imagem: 'assets/img/igreja/louvor2.jpg',
      tag: 'LOUVOR',
      titulo: 'Uma Igreja que Adora',
      descricao: 'Unidos em um só propósito: glorificar o nome do Senhor.'
    },
    {
      imagem: 'assets/img/igreja/apresentacao.jpg',
      tag: 'ACOLHIMENTO',
      titulo: 'Seja Bem-vindo',
      descricao: 'Um momento de boas-vindas e acolhimento àqueles que chegam à nossa igreja.'
    },
    {
      imagem: 'assets/img/igreja/apresentacao2.jpg',
      tag: 'ACOLHIMENTO',
      titulo: 'Recebidos com Amor',
      descricao: 'Celebramos a alegria de receber novas vidas em nossa família de fé.'
    },
    {
      imagem: 'assets/img/igreja/irmaos.jpg',
      tag: 'COMUNHÃO',
      titulo: 'Família de Fé',
      descricao: 'Unidos pelo amor de Cristo e fortalecidos pela comunhão.'
    },
    {
      imagem: 'assets/img/igreja/louvor3.jpg',
      tag: 'ADORAÇÃO',
      titulo: 'Louvores ao Rei',
      descricao: 'Expressando nossa gratidão a Deus por meio da música e da adoração.'
    },
    {
      imagem: 'assets/img/igreja/mulheres.jpg',
      tag: 'MULHERES',
      titulo: 'Mulheres em Adoração',
      descricao: 'Mulheres que glorificam o nome do Senhor através do louvor.'
    },
    {
      imagem: 'assets/img/igreja/cantata-natal.jpg',
      tag: 'CANTATA DE NATAL',
      titulo: 'O Nascimento de Jesus',
      descricao: 'Celebrando o verdadeiro significado do Natal: o nascimento do nosso Salvador.'
    },
    {
      imagem: 'assets/img/igreja/jovens.jpg',
      tag: 'JUVENTUDE',
      titulo: 'Jovens para Cristo',
      descricao: 'Uma geração que busca a Deus e se dedica à Sua obra.'
    },
    {
      imagem: 'assets/img/igreja/igreja2.jpg',
      tag: 'NOSSA IGREJA',
      titulo: 'Um Lugar de Comunhão',
      descricao: 'Um espaço de acolhimento, oração e crescimento espiritual.'
    },
    {
      imagem: 'assets/img/igreja/niver.jpg',
      tag: 'CELEBRAÇÃO',
      titulo: '30 Anos de Gratidão',
      descricao: 'Três décadas de fé, milagres e proclamação do Evangelho no Grande Colorado.'
    }
  ];

  slideIgrejaAtual: number = 0;
  private autoPlayTimer: any = null;
  isAutoPlayPausado: boolean = false;
  historiaNoFim: boolean = false;
  lightboxAberto: boolean = false;
  lightboxIndice: number = 0;

  // =========================================================================
  // 3. CARROSSEL DE PESSOAS E CARGOS
  // =========================================================================
  membrosEquipe: MembroEquipe[] = [
    {
      nome: 'Pr. Carlos Andrade',
      cargo: 'Pastor Presidente',
      departamento: 'Diretoria Executiva',
      foto: 'assets/img/equipe/pastor-presidente.jpg',
      descricao: 'Liderança espiritual, cuidado pastoral e ministração da Palavra.'
    },
    {
      nome: 'Pra. Débora Andrade',
      cargo: 'Pastora & Ministério de Mulheres',
      departamento: 'Ministério Feminino',
      foto: 'assets/img/equipe/pastora-mulheres.jpg',
      descricao: 'Mentoria familiar, aconselhamento e coordenação feminina.'
    },
    {
      nome: 'Pr. Marcos Oliveira',
      cargo: 'Pastor Vice-Presidente',
      departamento: 'Ensino Teológico',
      foto: 'assets/img/equipe/pastor-vice.jpg',
      descricao: 'Apoio à diretoria, formação de obreiros e Escola Dominical.'
    },
    {
      nome: 'Lucas Gabriel',
      cargo: 'Líder da Juventude',
      departamento: 'Ministério Jovem',
      foto: 'assets/img/equipe/lider-jovens.jpg',
      descricao: 'Discipulado de jovens, eventos dinâmicos e conexão da nova geração.'
    },
    {
      nome: 'Camila Silva',
      cargo: 'Líder de Louvor e Adoração',
      departamento: 'Música & Artes',
      foto: 'assets/img/equipe/lider-louvor.jpg',
      descricao: 'Direção do coral, bandas e atmosfera de adoração nos cultos.'
    },
    {
      nome: 'Diácono André Santos',
      cargo: 'Diácono & Ação Social',
      departamento: 'Diaconia e Assistência',
      foto: 'assets/img/equipe/diacono-social.jpg',
      descricao: 'Recepção, apoio logístico e assistência às famílias da comunidade.'
    }
  ];

  private sitePublicoService = inject(SitePublicoService);
  informacoes = computed(() => this.sitePublicoService.dados()?.informacoes);
  paragrafosSobre = computed(() => {
    const conteudo = this.informacoes()?.sobreConteudo;
    if (!conteudo) return [];
    return conteudo.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  });

  indiceEquipe: number = 0;
  itensPorVez: number = 4;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.sitePublicoService.carregar();
    if (this.isBrowser) {
      this.atualizarItensPorVez();
      this.iniciarAutoPlay();
    }
  }

  ngOnDestroy(): void {
    this.pararAutoPlay();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.isBrowser) {
      this.atualizarItensPorVez();
    }
  }

  // --- LÓGICA DO CARROSSEL HERO (IGREJA) ---
  proximoSlideIgreja(): void {
    this.slideIgrejaAtual = (this.slideIgrejaAtual + 1) % this.slidesIgreja.length;
  }

  anteriorSlideIgreja(): void {
    this.slideIgrejaAtual =
      (this.slideIgrejaAtual - 1 + this.slidesIgreja.length) % this.slidesIgreja.length;
  }

  irParaSlideIgreja(index: number): void {
    this.slideIgrejaAtual = index;
  }

  iniciarAutoPlay(): void {
    this.pararAutoPlay();
    if (!this.isBrowser) return;
    this.autoPlayTimer = setInterval(() => {
      if (!this.isAutoPlayPausado) {
        this.proximoSlideIgreja();
      }
    }, 6000);
  }

  pararAutoPlay(): void {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  pausarAutoPlay(): void {
    this.isAutoPlayPausado = true;
  }

  retomarAutoPlay(): void {
    if (!this.lightboxAberto) {
      this.isAutoPlayPausado = false;
    }
  }

  abrirLightbox(index: number): void {
    this.lightboxIndice = index;
    this.lightboxAberto = true;
    this.isAutoPlayPausado = true;
  }

  fecharLightbox(): void {
    this.lightboxAberto = false;
    this.isAutoPlayPausado = false;
  }

  onHistoriaScroll(event: Event): void {
    const el = event.target as HTMLElement;
    this.historiaNoFim = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
  }

  rolarHistoria(el: HTMLElement): void {
    el.scrollBy({ top: 140, behavior: 'smooth' });
  }

  // --- LÓGICA DO CARROSSEL DE EQUIPE (PESSOAS E CARGOS) ---
  atualizarItensPorVez(): void {
    if (!this.isBrowser) return;
    const largura = window.innerWidth;
    if (largura >= 1200) {
      this.itensPorVez = 4;
    } else if (largura >= 992) {
      this.itensPorVez = 3;
    } else if (largura >= 640) {
      this.itensPorVez = 2;
    } else {
      this.itensPorVez = 1;
    }

    const max = this.getMaxIndiceEquipe();
    if (this.indiceEquipe > max) {
      this.indiceEquipe = max;
    }
  }

  getMaxIndiceEquipe(): number {
    return Math.max(0, this.membrosEquipe.length - this.itensPorVez);
  }

  proximoEquipe(): void {
    const max = this.getMaxIndiceEquipe();
    if (this.indiceEquipe < max) {
      this.indiceEquipe++;
    } else {
      // Loop contínuo para retorno ao início
      this.indiceEquipe = 0;
    }
  }

  anteriorEquipe(): void {
    const max = this.getMaxIndiceEquipe();
    if (this.indiceEquipe > 0) {
      this.indiceEquipe--;
    } else {
      // Loop contínuo para ir ao final
      this.indiceEquipe = max;
    }
  }

  irParaEquipe(idx: number): void {
    const max = this.getMaxIndiceEquipe();
    this.indiceEquipe = Math.min(Math.max(0, idx), max);
  }

  getPaginasEquipe(): number[] {
    const max = this.getMaxIndiceEquipe();
    const paginas: number[] = [];
    for (let i = 0; i <= max; i++) {
      paginas.push(i);
    }
    return paginas;
  }

  getTranslateXEquipe(): string {
    const percentPorItem = 100 / this.itensPorVez;
    const offset = this.indiceEquipe * percentPorItem;
    return `translateX(-${offset}%)`;
  }
}
