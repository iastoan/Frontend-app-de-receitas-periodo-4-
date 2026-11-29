import type { ReceitaResumo } from "./planoService";
import { lerUsuario } from "./sessaoService";

const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

// Resultado da pesquisa no Spoonacular. Os títulos vêm em inglês.
export interface ResultadoBusca {
  id: number;
  title: string;
  image?: string;
}

async function pedir<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      "X-Usuario-Id": String(lerUsuario()?.id ?? ""),
    },
    ...init,
  });
  if (!res.ok) {
  const corpo = await res.text();
  // Se for JSON (erro padrão do Spring), mostra uma mensagem simples.
  const mensagem = corpo && !corpo.trim().startsWith("{") ? corpo : `Erro ${res.status} ao falar com o servidor.`;
  throw new Error(mensagem);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

// Campos do detalhe da Spoonacular que usamos (o resto é ignorado).
export interface DetalheApi {
  id: number;
  title: string;
  image?: string | null;
  readyInMinutes?: number | null;
  servings?: number | null;
  summary?: string | null;
  instructions?: string | null;
  dishTypes?: string[];
  extendedIngredients?: { original?: string; amount?: number; unit?: string; name?: string }[];
  analyzedInstructions?: { steps?: { number: number; step: string }[] }[];
}

export const receitaService = {
  // Pesquisa receitas pelo nome, no Spoonacular.
  buscar: async (nome: string): Promise<ResultadoBusca[]> => {
    const dados = await pedir<{ results?: ResultadoBusca[] }>(
      `/api/receitas/buscar?nome=${encodeURIComponent(nome)}`,
    );
    return dados.results ?? [];
  },

  // Detalhe completo de uma receita da API (ingredientes e modo de preparo).
  detalhes: (id: number) => pedir<DetalheApi>(`/api/receitas/${id}`),

  // Receitas aleatórias da API. 'tipo' é opcional (ex.: "dessert", "salad").
  explorar: (tipo?: string, quantidade = 60) => {
    const params = new URLSearchParams({ quantidade: String(quantidade) });
    if (tipo) params.set("tipo", tipo);
    return pedir<{ results?: ResultadoBusca[] }>(`/api/receitas/explorar?${params}`).then(
      (dados) => dados.results ?? [],
    );
  },

  // Salva a receita escolhida no nosso banco e devolve o id interno dela.
  importar: (spoonacularId: number) =>
    pedir<ReceitaResumo>(`/api/receitas/importar/${spoonacularId}`, { method: "POST" }),

  // As 5 receitas escolhidas mais recentemente pelo usuário.
  listarRecentes: () => pedir<ReceitaResumo[]>("/api/receitas/recentes"),

  // Registra a escolha de uma receita (já salva no banco, com id interno).
  registrarRecente: (receitaId: number) =>
    pedir<void>("/api/receitas/recentes", {
      method: "POST",
      body: JSON.stringify({ receitaId }),
    }),
};
