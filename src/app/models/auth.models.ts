export type PerfilUsuario = 'Administrador' | 'Editor';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  permissoes: string[];
}

export interface UsuarioLogado {
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  permissoes: string[];
}

export interface AlterarSenhaRequest {
  senhaAtual: string;
  novaSenha: string;
  confirmacaoNovaSenha: string;
}
