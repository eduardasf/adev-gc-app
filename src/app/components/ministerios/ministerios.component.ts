import { Component, effect, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { SitePublicoService } from '../../services/site-publico.service';

export interface Ministerio {
  id: string;
  nome: string;
  categoria: 'geracoes' | 'ministerios';
  categoriaBadge: string;
  icone: string;
  encontros: string;
  lider: string;
  descricao: string;
}

@Component({
  selector: 'app-ministerios',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ministerios.component.html',
  styleUrl: './ministerios.component.scss'
})
export class MinisteriosComponent implements OnInit {
  private sitePublicoService = inject(SitePublicoService);
  categoriaAtiva: 'todos' | 'geracoes' | 'ministerios' = 'todos';

  whatsappNumero = environment.whatsappNumero;

  constructor() {
    effect(() => {
      const dados = this.sitePublicoService.dados();
      if (!dados) return;

      if (dados.informacoes?.whatsappNumero) {
        this.whatsappNumero = dados.informacoes.whatsappNumero;
      }

      if (dados.ministerios.length > 0) {
        this.ministerios = dados.ministerios.map((m) => ({
          id: m.id,
          nome: m.nome,
          categoria: m.categoria === 1 ? 'geracoes' : 'ministerios',
          categoriaBadge: m.categoriaBadge,
          icone: m.icone,
          encontros: m.encontros,
          lider: m.lider,
          descricao: m.descricao,
        }));
      }
    });
  }

  ngOnInit(): void {
    this.sitePublicoService.carregar();
  }

  ministerios: Ministerio[] = [
    {
      id: 'louvor',
      nome: 'Louvor & Adoração',
      categoria: 'ministerios',
      categoriaBadge: 'Música & Artes',
      icone: 'fa-solid fa-music',
      encontros: 'Quintas 19:30 e Domingos 19:00',
      lider: 'Ricardo Borges',
      descricao: 'Condução musical dos cultos, unindo cantores e instrumentistas no louvor congregacional com fundamentação bíblica.'
    },
    {
      id: 'jovens',
      nome: 'Juventude ADEV',
      categoria: 'geracoes',
      categoriaBadge: 'Jovens',
      icone: 'fa-solid fa-fire',
      encontros: 'Sábados às 19:30',
      lider: 'Irenildes, Stael José e Dinaelle',
      descricao: 'Comunhão, discipulado e encontros dinâmicos para fortalecer a fé de jovens e adolescentes no Evangelho.'
    },
    {
      id: 'mulheres',
      nome: 'Ministério das Mulheres',
      categoria: 'geracoes',
      categoriaBadge: 'Mulheres',
      icone: 'fa-solid fa-heart',
      encontros: 'Terças 19:30 e encontros mensais',
      lider: 'Pra. Rosemary Aquino',
      descricao: 'Acolhimento, mentoria bíblica e intercessão contínua pelas famílias e pelas necessidades da comunidade.'
    },
    {
      id: 'homens',
      nome: 'Ministério de Homens',
      categoria: 'geracoes',
      categoriaBadge: 'Homens',
      icone: 'fa-solid fa-shield-halved',
      encontros: '1º sábado do mês às 08:00',
      lider: 'Adilce Xavier',
      descricao: 'Encorajamento e comunhão masculina, desenvolvendo o sacerdócio no lar e a integridade na caminhada cristã.'
    },
    {
      id: 'kids',
      nome: 'ADEV Kids',
      categoria: 'geracoes',
      categoriaBadge: 'Infantil',
      icone: 'fa-solid fa-child-reaching',
      encontros: 'Domingos às 09:00 e 19:00',
      lider: 'Magda',
      descricao: 'Cuidado seguro e ensino didático das Sagradas Escrituras em salinhas preparadas com carinho.'
    },
    {
      id: 'comunicacao',
      nome: 'Comunicação & Mídia',
      categoria: 'ministerios',
      categoriaBadge: 'Mídia & Redes',
      icone: 'fa-solid fa-camera',
      encontros: 'Escalas nos cultos e transmissões',
      lider: 'Equipe de Mídia ADEV',
      descricao: 'Sonorização, projeção, fotografia e expansão da mensagem de Cristo nas redes sociais.'
    },
    // {
    //   id: 'diaconia',
    //   nome: 'Ação Social & Diaconia',
    //   categoria: 'ministerios',
    //   categoriaBadge: 'Serviço',
    //   icone: 'fa-solid fa-hand-holding-heart',
    //   encontros: 'Recepção nos cultos e ações sociais',
    //   lider: 'Equipe Social',
    //   descricao: 'Acolhimento afetuoso nos cultos, suporte operacional e assistência com cestas básicas às famílias da comunidade.'
    // },
    // {
    //   id: 'ensino',
    //   nome: 'Escola Dominical (EBD)',
    //   categoria: 'ministerios',
    //   categoriaBadge: 'Ensino Bíblico',
    //   icone: 'fa-solid fa-book-bible',
    //   encontros: 'Domingos das 09:00 às 10:30',
    //   lider: 'Pr. Marcos Oliveira',
    //   descricao: 'Classes temáticas e estudo bíblico sistemático para todas as idades, promovendo discernimento e maturidade cristã.'
    // },
    // {
    //   id: 'oracao',
    //   nome: 'Intercessão & Oração',
    //   categoria: 'ministerios',
    //   categoriaBadge: 'Oração',
    //   icone: 'fa-solid fa-hands-praying',
    //   encontros: 'Vigílias e clamor semanal',
    //   lider: 'Equipe Pastoral & Obreiros',
    //   descricao: 'Ministério dedicado a clamar pela igreja, pela liderança, pelos lares, enfermos e pelo avivamento da comunidade.'
    // }
  ];

  get ministeriosFiltrados(): Ministerio[] {
    if (this.categoriaAtiva === 'todos') {
      return this.ministerios;
    }
    return this.ministerios.filter(m => m.categoria === this.categoriaAtiva);
  }

  setCategoria(categoria: 'todos' | 'geracoes' | 'ministerios'): void {
    this.categoriaAtiva = categoria;
  }

  solicitarParticipacao(m: Ministerio): void {
    const mensagem = `Olá! Tenho interesse em participar e servir no *${m.nome}* da ADEV Grande Colorado.`;
    const url = `https://wa.me/${this.whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
