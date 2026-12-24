import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID, signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SitePublicoService } from '../../services/site-publico.service';
import { ImageLightboxComponent } from '../../shared/image-lightbox/image-lightbox.component';

export interface HorarioCulto {
  dia: string;
  frequencia: string;
  titulo: string;
  horario: string;
  descricao: string;
  aberto?: boolean;
}

export interface EventoEspecial {
  data: string;
  mes: string;
  frequencia: string;
  titulo: string;
  horario: string;
  descricao: string;
  destaque?: boolean;
  aberto?: boolean;
}

export interface SlideIgreja {
  imagem: string;
  tag: string;
  titulo: string;
  descricao: string;
}

@Component({
    selector: 'app-inicio.component',
    imports: [CommonModule, RouterLink, ImageLightboxComponent],
    templateUrl: './inicio.component.html',
    styleUrl: './inicio.component.scss',
    host: {
        '(window:scroll)': 'atualizarPosicaoWhatsapp()',
        '(window:resize)': 'atualizarPosicaoWhatsapp()',
    },
})
export class InicioComponent implements OnInit, OnDestroy {
  private sitePublicoService = inject(SitePublicoService);
  dadosSite = this.sitePublicoService.dados;
  informacoes = computed(() => this.dadosSite()?.informacoes);

  // Recorte do texto "Sobre a igreja" para o card da tela inicial
  sobreRecorte = computed(() => {
    const texto = this.informacoes()?.sobreConteudo;
    if (!texto) {
      return 'Acreditamos que a igreja é um lugar de acolhimento, comunhão e crescimento espiritual. Aqui, todos são bem-vindos! Venha fazer parte da nossa família e caminhar conosco nessa jornada de fé.';
    }
    return texto.length > 210 ? texto.slice(0, 210).trimEnd() + '...' : texto;
  });

  // Configurações do WhatsApp dinâmicas com fallback
  whatsappUrl = computed(() => {
    const numero = this.informacoes()?.whatsappNumero ?? environment.whatsappNumero;
    const msg = this.informacoes()?.whatsappMensagemOracao ?? environment.whatsappMensagemOracao;
    return `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
  });

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);

    effect(() => {
      const dados = this.dadosSite();
      if (!dados) return;

      this.horarios = dados.horariosFixos.map((h) => ({
        dia: h.diaSemanaSigla ?? '',
        frequencia: h.frequencia,
        titulo: h.titulo,
        horario: h.horario,
        descricao: h.descricao,
        aberto: false,
      }));

      this.eventosEspeciais = dados.eventosEspeciais.map((ev) => ({
        data: ev.dia ?? '',
        mes: ev.mes ?? '',
        frequencia: ev.frequencia,
        titulo: ev.titulo,
        horario: ev.horario,
        descricao: ev.descricao,
        destaque: ev.destaque,
        aberto: false,
      }));
    });
  }

  ngOnInit(): void {
    this.sitePublicoService.carregar();
    if (this.isBrowser) this.atualizarPosicaoWhatsapp();
    if (this.isBrowser) {
      this.iniciarAutoPlay();
      this.iniciarTimerTooltip();
    }
  }

  // Slides do Card da Igreja
  slidesIgreja: SlideIgreja[] = [
    {
      imagem: 'assets/img/igreja.png',
      tag: 'NOSSO TEMPLO',
      titulo: 'ADEV Grande Colorado',
      descricao: 'Há 30 anos, levando a Palavra de Deus à nossa comunidade.',
    },
    {
      imagem: 'assets/img/igreja/louvor.jpg',
      tag: 'LOUVOR',
      titulo: 'Adoração ao Senhor',
      descricao: 'Celebrando a presença de Deus através do louvor e da adoração.',
    },
    {
      imagem: 'assets/img/igreja/louvor2.jpg',
      tag: 'LOUVOR',
      titulo: 'Uma Igreja que Adora',
      descricao: 'Unidos em um só propósito: glorificar o nome do Senhor.',
    },
    {
      imagem: 'assets/img/igreja/apresentacao.jpg',
      tag: 'ACOLHIMENTO',
      titulo: 'Seja Bem-vindo',
      descricao: 'Um momento de boas-vindas e acolhimento àqueles que chegam à nossa igreja.',
    },
    {
      imagem: 'assets/img/igreja/apresentacao2.jpg',
      tag: 'ACOLHIMENTO',
      titulo: 'Recebidos com Amor',
      descricao: 'Celebramos a alegria de receber novas vidas em nossa família de fé.',
    },
    {
      imagem: 'assets/img/igreja/irmaos.jpg',
      tag: 'COMUNHÃO',
      titulo: 'Família de Fé',
      descricao: 'Unidos pelo amor de Cristo e fortalecidos pela comunhão.',
    },
    {
      imagem: 'assets/img/igreja/louvor3.jpg',
      tag: 'ADORAÇÃO',
      titulo: 'Louvores ao Rei',
      descricao: 'Expressando nossa gratidão a Deus por meio da música e da adoração.',
    },
    {
      imagem: 'assets/img/igreja/mulheres.jpg',
      tag: 'MULHERES',
      titulo: 'Mulheres em Adoração',
      descricao: 'Mulheres que glorificam o nome do Senhor através do louvor.',
    },
    {
      imagem: 'assets/img/igreja/cantata-natal.jpg',
      tag: 'CANTATA DE NATAL',
      titulo: 'O Nascimento de Jesus',
      descricao: 'Celebrando o verdadeiro significado do Natal: o nascimento do nosso Salvador.',
    },
    {
      imagem: 'assets/img/igreja/jovens.jpg',
      tag: 'JUVENTUDE',
      titulo: 'Jovens para Cristo',
      descricao: 'Uma geração que busca a Deus e se dedica à Sua obra.',
    },
    {
      imagem: 'assets/img/igreja/igreja2.jpg',
      tag: 'NOSSA IGREJA',
      titulo: 'Um Lugar de Comunhão',
      descricao: 'Um espaço de acolhimento, oração e crescimento espiritual.',
    },
    {
      imagem: 'assets/img/igreja/niver.jpg',
      tag: 'CELEBRAÇÃO',
      titulo: '30 Anos de Gratidão',
      descricao: 'Três décadas de fé, milagres e proclamação do Evangelho no Grande Colorado.',
    },
  ];

  slideIgrejaAtual: number = 0;
  private autoPlayTimer: any = null;
  isAutoPlayPausado: boolean = false;
  lightboxAberto: boolean = false;
  lightboxIndice: number = 0;
  mostrarTooltipInicial: boolean = true;
  whatsappBottom = signal<number>(26);

  atualizarPosicaoWhatsapp(): void {
    if (!this.isBrowser) return;

    const margemBase = window.innerWidth <= 575 ? 20 : 26;
    const footer = document.querySelector('.layout-footer');

    if (!footer) {
      this.whatsappBottom.set(margemBase);
      return;
    }

    const footerTop = footer.getBoundingClientRect().top;
    const sobreposicao = window.innerHeight - footerTop;

    this.whatsappBottom.set(sobreposicao > 0 ? margemBase + sobreposicao : margemBase);
  }
  private tooltipTimer: any = null;
  private isBrowser: boolean;

  ngOnDestroy(): void {
    this.pararAutoPlay();
    if (this.tooltipTimer) {
      clearTimeout(this.tooltipTimer);
      this.tooltipTimer = null;
    }
  }

  iniciarTimerTooltip(): void {
    this.tooltipTimer = setTimeout(() => {
      this.mostrarTooltipInicial = false;
    }, 6000);
  }

  proximoSlideIgreja(): void {
    this.slideIgrejaAtual =
      (this.slideIgrejaAtual + 1) % this.slidesIgreja.length;
  }

  anteriorSlideIgreja(): void {
    this.slideIgrejaAtual =
      (this.slideIgrejaAtual - 1 + this.slidesIgreja.length) %
      this.slidesIgreja.length;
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

  abaAtiva: 'horarios' | 'eventos' = 'horarios';

  horarios: HorarioCulto[] = [
    {
      dia: 'TER',
      frequencia: 'Terça-feira',
      titulo: 'Culto de Ensino',
      horario: '19:30H',
      descricao:
        'Estudo aprofundado das Sagradas Escrituras para edificação, fortalecimento na fé e crescimento espiritual de toda a igreja.',
      aberto: false,
    },
    {
      dia: 'QUA',
      frequencia: 'Quarta-feira',
      titulo: 'Tarde da Bênção',
      horario: '15:00H',
      descricao:
        'Clamor com orações de cura, libertação e manifestação do poder e da graça de Deus.',
      aberto: false,
    },
    {
      dia: 'QUI',
      frequencia: 'Quinta-feira',
      titulo: 'Culto de Oração',
      horario: '19:30H',
      descricao:
        'Momento de intercessão pelas famílias, busca pelo Espírito Santo e intimidade com Deus.',
      aberto: false,
    },
    {
      dia: 'DOM',
      frequencia: 'Domingo pela manhã',
      titulo: 'Escola Bíblica Dominical (EBD)',
      horario: '09:00H',
      descricao:
        'Classes bíblicas divididas por faixas etárias (crianças, adolescentes, jovens e adultos) com ensino dinâmico da Palavra de Deus.',
      aberto: false,
    },
    {
      dia: 'DOM',
      frequencia: 'Domingo à noite',
      titulo: 'Culto da Família',
      horario: '19:00H',
      descricao:
        'Celebração congregacional com louvor, adoração e ministração especial da Palavra para todas as famílias.',
      aberto: false,
    },
  ];

  eventosEspeciais: EventoEspecial[] = [
    {
      data: '31',
      mes: 'DEZ',
      frequencia: '31 de Dezembro',
      titulo: 'Jantar da Virada - Ano Novo',
      horario: '21H',
      descricao:
        'Vamos celebrar a chegada do novo ano em comunhão, agradecendo a Deus por mais um ciclo. Quem desejar participar, pedimos que traga um prato para compartilhar com os irmãos.',
      destaque: true,
      aberto: false,
    },
    {
      data: '10',
      mes: 'JAN',
      frequencia: 'Segundo domingo do mês',
      titulo: 'Ceia do Senhor',
      horario: '19H',
      descricao:
        'Um momento especial de comunhão, reflexão e gratidão, em memória do sacrifício de Jesus Cristo por nós. Venha participar conosco deste momento de fé e unidade como igreja.',
      destaque: true,
      aberto: false,
    },
  ];

  setAba(aba: 'horarios' | 'eventos'): void {
    this.abaAtiva = aba;
  }

  toggleHorario(index: number): void {
    this.horarios[index].aberto = !this.horarios[index].aberto;
  }

  toggleEvento(index: number): void {
    this.eventosEspeciais[index].aberto = !this.eventosEspeciais[index].aberto;
  }

  compartilharWhatsApp(
    titulo: string,
    horario: string,
    diaOuData: string,
    event: MouseEvent,
  ): void {
    event.stopPropagation();

    const mensagem = `A paz do Senhor! 🙏\n\nQuero te convidar para o culto *${titulo}* na ADEV Grande Colorado!\n\n📅 ${diaOuData} às ${horario}\n📍 ADEV Grande Colorado\n\nVenha estar conosco para adorar ao Senhor!`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(mensagem)}`;

    if (typeof window !== 'undefined') {
      window.open(url, '_blank');
    }
  }
}
