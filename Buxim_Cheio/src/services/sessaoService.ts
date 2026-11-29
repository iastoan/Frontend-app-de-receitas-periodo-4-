// Guarda no navegador quem está logado, só para mostrar o nome na tela.
// O servidor não confia nesse valor: ele é só uma conveniência de exibição.
const CHAVE = "receitasja-usuario";

export interface UsuarioSessao {
  id: number;
  nome: string;
  email: string;
}

export function salvarUsuario(usuario: UsuarioSessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(usuario));
  } catch {
    // Sem localStorage (janela privada, por exemplo), o nome só não aparece.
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

export function limparUsuario() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Nada a fazer se o navegador bloqueou o armazenamento.
  }
}
