
import type { UsuarioSessao } from "./sessaoService";

const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export interface Usuario extends UsuarioSessao {}

async function enviar<T>(path: string, corpo: unknown): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Verifique se o back está rodando."
    );
  }

  if (res.status === 401) {
    throw new Error("E-mail ou senha inválidos.");
  }

  if (res.status === 409) {
    throw new Error("Este e-mail já está cadastrado.");
  }

  if (res.status === 400) {
    throw new Error(
      "Não foi possível realizar o cadastro. Confira os dados informados."
    );
  }

  if (!res.ok) {
    throw new Error("Erro inesperado no servidor.");
  }

  return (await res.json()) as T;
}

export const authService = {
  login: (email: string, senha: string) =>
    enviar<Usuario>("/api/auth/login", {
      email,
      senha,
    }),

  cadastrar: (
    nome: string,
    email: string,
    senha: string,
    confirmarSenha: string
  ) =>
    enviar<Usuario>("/api/auth/cadastro", {
      nome,
      email,
      senha,
      confirmarSenha,
    }),
};
