import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { IrmaoIgrejaDto, MinisterioSecretariaDto } from '@models/admin.models';
import { AdminService } from '@services/admin.service';
import { AdminPageHeaderComponent } from '@shared/admin-page-header/admin-page-header.component';

@Component({
  selector: 'app-secretaria-ministerios',
  imports: [AdminPageHeaderComponent],
  templateUrl: './secretaria-ministerios.component.html',
})
export class SecretariaMinisteriosComponent implements OnInit {
  private adminService = inject(AdminService);

  ministerios = signal<MinisterioSecretariaDto[]>([]);
  todosMembros = signal<IrmaoIgrejaDto[]>([]);
  carregando = signal(true);
  termoBusca = signal('');

  ministerioSelecionado = signal<MinisterioSecretariaDto | null>(null);
  termoBuscaModal = signal('');
  filtroParticipacaoModal = signal<'todos' | 'participam' | 'nao-participam'>('todos');
  membrosSelecionados = signal<string[]>([]);
  gestoresSelecionados = signal<string[]>([]);
  salvando = signal(false);
  feedback = signal<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  ministeriosFiltrados = computed(() => {
    const termo = this.termoBusca().trim().toLowerCase();
    if (!termo) {
      return this.ministerios();
    }

    return this.ministerios().filter(
      (m) =>
        m.nome.toLowerCase().includes(termo) ||
        m.lider.toLowerCase().includes(termo) ||
        m.membros.some((mb) => mb.nome.toLowerCase().includes(termo))
    );
  });

  membrosFiltradosModal = computed(() => {
    const termo = this.termoBuscaModal().trim().toLowerCase();
    const participacao = this.filtroParticipacaoModal();
    const selecionados = new Set(this.membrosSelecionados());

    let lista = this.todosMembros().filter((m) => m.ativo);
    if (participacao === 'participam') {
      lista = lista.filter((m) => selecionados.has(m.id));
    } else if (participacao === 'nao-participam') {
      lista = lista.filter((m) => !selecionados.has(m.id));
    }

    if (!termo) {
      return lista;
    }

    return lista.filter(
      (m) => m.nome.toLowerCase().includes(termo) || m.telefone.toLowerCase().includes(termo)
    );
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.adminService.listarMinisteriosSecretaria().subscribe({
      next: (lista) => {
        this.ministerios.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.carregando.set(false);
        this.mostrarFeedback('erro', 'Não foi possível carregar as equipes dos ministérios.');
      },
    });

    this.adminService.listarIrmaos().subscribe({
      next: (lista) => this.todosMembros.set(lista),
    });
  }

  atualizarBusca(valor: string): void {
    this.termoBusca.set(valor);
  }

  atualizarBuscaModal(valor: string): void {
    this.termoBuscaModal.set(valor);
  }

  abrirModalEquipe(ministerio: MinisterioSecretariaDto): void {
    this.ministerioSelecionado.set(ministerio);
    this.termoBuscaModal.set('');
    this.filtroParticipacaoModal.set('todos');
    this.membrosSelecionados.set(ministerio.membros.map((m) => m.irmaoId));
    this.gestoresSelecionados.set(ministerio.gestores.map((g) => g.irmaoId));
  }

  fecharModalEquipe(): void {
    this.ministerioSelecionado.set(null);
    this.termoBuscaModal.set('');
    this.filtroParticipacaoModal.set('todos');
  }

  estaSelecionado(irmaoId: string): boolean {
    return this.membrosSelecionados().includes(irmaoId);
  }

  ehGestor(irmaoId: string): boolean {
    return this.gestoresSelecionados().includes(irmaoId);
  }

  alternarMembro(irmaoId: string): void {
    if (this.estaSelecionado(irmaoId)) {
      this.membrosSelecionados.update((atual) => atual.filter((id) => id !== irmaoId));
      this.gestoresSelecionados.update((atual) => atual.filter((id) => id !== irmaoId));
    } else {
      this.membrosSelecionados.update((atual) => [...atual, irmaoId]);
    }
  }

  alternarGestor(irmaoId: string): void {
    if (!this.estaSelecionado(irmaoId)) {
      this.membrosSelecionados.update((atual) => [...atual, irmaoId]);
    }

    this.gestoresSelecionados.update((atual) =>
      atual.includes(irmaoId) ? atual.filter((id) => id !== irmaoId) : [...atual, irmaoId]
    );
  }

  salvarEquipe(): void {
    const ministerio = this.ministerioSelecionado();
    if (!ministerio) {
      return;
    }

    this.salvando.set(true);
    this.adminService
      .salvarMembrosMinisterio(ministerio.id, {
        membroIds: this.membrosSelecionados(),
        gestorIds: this.gestoresSelecionados(),
      })
      .subscribe({
        next: () => {
          this.salvando.set(false);
          this.fecharModalEquipe();
          this.carregar();
          this.mostrarFeedback('sucesso', `Equipe de '${ministerio.nome}' atualizada com sucesso!`);
        },
        error: () => {
          this.salvando.set(false);
          this.mostrarFeedback('erro', 'Não foi possível salvar a equipe do ministério.');
        },
      });
  }

  contarDemaisMembros(min: MinisterioSecretariaDto): number {
    return min.membros.filter((m) => !m.ehLider).length;
  }

  private mostrarFeedback(tipo: 'sucesso' | 'erro', texto: string): void {
    this.feedback.set({ tipo, texto });
    setTimeout(() => this.feedback.set(null), 4000);
  }
}
