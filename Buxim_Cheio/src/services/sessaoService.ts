
const CHAVE = "receitasja-usuario";

export interface UsuarioSessao {
  id: number;
  nome: string;
  email: string;
  token: string;
  tipo: string;
}

export function salvarUsuario(usuario: UsuarioSessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(usuario));
  } catch {
    // Não foi possível salvar a sessão no navegador.
  }
}

export function lerUsuario(): UsuarioSessao | null {
  try {
    const valor = localStorage.getItem(CHAVE);
    return valor ? (JSON.parse(valor) as UsuarioSessao) : null;
  } catch {
    return null;
  }
}

export function obterToken(): string | null {
  return lerUsuario()?.token ?? null;
}

export function limparUsuario() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Nada a fazer se o navegador bloquear o armazenamento.
  }
}
