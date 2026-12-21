import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  EventEmitter,
  HostListener,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  SimpleChanges,
} from '@angular/core';

export interface LightboxSlide {
  imagem: string;
  titulo: string;
  tag?: string;
  descricao?: string;
}

@Component({
  selector: 'app-image-lightbox',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-lightbox.component.html',
  styleUrl: './image-lightbox.component.scss',
})
export class ImageLightboxComponent implements OnChanges, OnDestroy {
  @Input() aberto: boolean = false;
  @Input() slides: LightboxSlide[] = [];
  @Input() indiceInicial: number = 0;
  @Output() fechar = new EventEmitter<void>();

  indiceAtual: number = 0;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['indiceInicial'] || changes['aberto']) {
      if (this.aberto) {
        this.indiceAtual = Math.min(
          Math.max(0, this.indiceInicial),
          Math.max(0, this.slides.length - 1),
        );
        this.travarScrollBody(true);
      } else {
        this.travarScrollBody(false);
      }
    }
  }

  ngOnDestroy(): void {
    this.travarScrollBody(false);
  }

  get slideAtual(): LightboxSlide | null {
    return this.slides[this.indiceAtual] ?? null;
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.aberto) return;

    if (event.key === 'Escape') {
      this.fecharModal();
    } else if (event.key === 'ArrowRight' && this.slides.length > 1) {
      this.proximo();
    } else if (event.key === 'ArrowLeft' && this.slides.length > 1) {
      this.anterior();
    }
  }

  fecharModal(): void {
    this.travarScrollBody(false);
    this.fechar.emit();
  }

  proximo(): void {
    if (this.slides.length <= 1) return;
    this.indiceAtual = (this.indiceAtual + 1) % this.slides.length;
  }

  anterior(): void {
    if (this.slides.length <= 1) return;
    this.indiceAtual =
      (this.indiceAtual - 1 + this.slides.length) % this.slides.length;
  }

  irPara(index: number): void {
    this.indiceAtual = index;
  }

  private travarScrollBody(travar: boolean): void {
    if (!this.isBrowser) return;
    document.body.style.overflow = travar ? 'hidden' : '';
  }
}
