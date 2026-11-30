
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { obterToken } from "../services/sessaoService";
import "./Categorias.css";
import "./Home.css";

interface Category {
  id: string;
  name: string;
  icon: string;
}

const CATEGORIES: Category[] = [
  { id: "entradas", name: "Entradas", icon: "🥗" },
  { id: "saladas", name: "Saladas", icon: "🥬" },
  { id: "sopas", name: "Sopas e caldos", icon: "🍲" },
  { id: "massas", name: "Massas", icon: "🍝" },
  { id: "carnes", name: "Carnes", icon: "🥩" },
  { id: "peixes", name: "Peixes e frutos do mar", icon: "🐟" },
  { id: "lanches", name: "Lanches e salgados", icon: "🍔" },
  { id: "sobremesas", name: "Sobremesas", icon: "🍰" },
  { id: "bebidas", name: "Bebidas", icon: "🥤" },
];

interface Ingrediente {
  nome: string;
  quantidade: string;
}

interface ReceitaUsuario {
  id: number;
  nome: string;
  descricao?: string;
  categoria: string;
  imagem?: string | null;
  tempoPreparo?: number | null;
  porcoes?: number | null;
  ingredientes?: Ingrediente[];
  preparo?: string[];
}

interface ReceitaSpoonacular {
  id: number;
  title: string;
  image?: string | null;
  readyInMinutes?: number | null;
  servings?: number | null;
}

interface DetalheSpoonacular {
  id: number;
  title: string;
  image?: string | null;
  summary?: string | null;
  readyInMinutes?: number | null;
  servings?: number | null;
  extendedIngredients?: {
    original?: string;
    name?: string;
    amount?: number;
    unit?: string;
  }[];
  analyzedInstructions?: {
    steps?: {
      number: number;
      step: string;
    }[];
  }[];
  instructions?: string | null;
}

interface ReceitaExibida {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  imagem?: string | null;
  tempoPreparo?: number | null;
  porcoes?: number | null;
  ingredientes: Ingrediente[];
  preparo: string[];
  origem: "Usuário" | "Spoonacular";
}

const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const TIPOS_SPOONACULAR: Record<string, string> = {
  entradas: "appetizer",
  saladas: "salad",
  sopas: "soup",
  massas: "pasta",
  carnes: "main course",
  peixes: "seafood",
  lanches: "snack",
  sobremesas: "dessert",
  bebidas: "drink",
};

const MENU = [
  { label: "Início", path: "/home" },
  { label: "Receitas", path: "/receitas" },
  { label: "Categorias", path: "/categorias" },
  { label: "Meus Planos", path: "/planos" },
  { label: "Meu Perfil", path: "/perfil" },
  { label: "Configurações", path: "/configuracoes" },
];

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function pertenceCategoria(
  receita: ReceitaUsuario,
  categoria: Category
): boolean {
  const nome = normalizar(receita.categoria || "");

  const equivalencias: Record<string, string[]> = {
    entradas: ["entrada", "entradas"],
    saladas: ["salada", "saladas"],
    sopas: ["sopa", "sopas", "caldo", "caldos"],
    massas: ["massa", "massas"],
    carnes: ["carne", "carnes"],
    peixes: ["peixe", "peixes", "frutos do mar"],
    lanches: ["lanche", "lanches", "salgado", "salgados"],
    sobremesas: ["sobremesa", "sobremesas"],
    bebidas: ["bebida", "bebidas"],
  };

  return (equivalencias[categoria.id] || []).some(
    (item) => nome === normalizar(item)
  );
}

function limparHtml(texto?: string | null): string {
  if (!texto) return "";

  return texto
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export default function RecipeCategories() {
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [receitas, setReceitas] = useState<ReceitaExibida[]>([]);
  const [receitaSelecionada, setReceitaSelecionada] =
    useState<ReceitaExibida | null>(null);

  const [carregando, setCarregando] = useState(false);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
  const [erro, setErro] = useState("");

  const [erroDetalhes, setErroDetalhes] = useState("");

  async function carregarReceitas(category: Category) {
    const token = obterToken();

    if (!token) {
      setErro("Sua sessão expirou. Faça login novamente.");
      return;
    }

    setCarregando(true);
    setErro("");
    setReceitas([]);

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    try {
      const [respostaUsuarios, respostaSpoonacular] =
        await Promise.allSettled([
          fetch(`${API_URL}/api/receitas/todas`, { headers }),
          fetch(
            `${API_URL}/api/receitas/explorar?tipo=${encodeURIComponent(
              TIPOS_SPOONACULAR[category.id]
            )}&quantidade=60`,
            { headers }
          ),
        ]);

      const resultados: ReceitaExibida[] = [];
      const falhas: string[] = [];

      if (respostaUsuarios.status === "fulfilled") {
        const resposta = respostaUsuarios.value;

        if (resposta.ok) {
          const dados: ReceitaUsuario[] = await resposta.json();

          const filtradas = dados
            .filter((receita) => pertenceCategoria(receita, category))
            .map((receita) => ({
              id: receita.id,
              nome: receita.nome,
              descricao: receita.descricao || "",
              categoria: receita.categoria,
              imagem: receita.imagem,
              tempoPreparo: receita.tempoPreparo,
              porcoes: receita.porcoes,
              ingredientes: receita.ingredientes || [],
              preparo: receita.preparo || [],
              origem: "Usuário" as const,
            }));

          resultados.push(...filtradas);
        } else {
          falhas.push("Não foi possível carregar as receitas dos usuários.");
        }
      } else {
        falhas.push("Não foi possível conectar às receitas dos usuários.");
      }

      if (respostaSpoonacular.status === "fulfilled") {
        const resposta = respostaSpoonacular.value;

        if (resposta.ok) {
          const dados: { results?: ReceitaSpoonacular[] } =
            await resposta.json();

          const filtradas = (dados.results || []).map((receita) => ({
            id: receita.id,
            nome: receita.title,
            descricao: "",
            categoria: category.name,
            imagem: receita.image,
            tempoPreparo: receita.readyInMinutes,
            porcoes: receita.servings,
            ingredientes: [],
            preparo: [],
            origem: "Spoonacular" as const,
          }));

          resultados.push(...filtradas);
        } else {
          falhas.push("Não foi possível carregar as receitas da Spoonacular.");
        }
      } else {
        falhas.push("Não foi possível conectar à Spoonacular.");
      }

      setReceitas(resultados);

      if (falhas.length > 0) {
        setErro(falhas.join(" "));
      }
    } catch (error) {
      console.error("Erro ao carregar receitas:", error);
      setErro("Ocorreu um erro ao carregar as receitas.");
    } finally {
      setCarregando(false);
    }
  }

  function handleClick(category: Category) {
    const next = selectedId === category.id ? null : category.id;

    setSelectedId(next);
    setReceitaSelecionada(null);
    setErroDetalhes("");

    if (next) {
      void carregarReceitas(category);
    } else {
      setReceitas([]);
      setErro("");
    }
  }

  async function abrirReceita(receita: ReceitaExibida) {
    setErroDetalhes("");

    // Receitas dos usuários já possuem todos os detalhes.
    if (receita.origem === "Usuário") {
      setReceitaSelecionada(receita);
      return;
    }

    // Receitas da Spoonacular precisam consultar os detalhes.
    const token = obterToken();

    if (!token) {
      setErroDetalhes("Sua sessão expirou. Faça login novamente.");
      return;
    }

    setCarregandoDetalhes(true);

    try {
      const resposta = await fetch(
        `${API_URL}/api/receitas/${receita.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar os detalhes da receita.");
      }

      const dados: DetalheSpoonacular = await resposta.json();

      const ingredientes: Ingrediente[] = (
        dados.extendedIngredients || []
      ).map((item) => ({
        nome: item.name || item.original || "Ingrediente",
        quantidade: item.original ||
          `${item.amount ?? ""} ${item.unit ?? ""}`.trim(),
      }));

      let preparo =
        dados.analyzedInstructions?.flatMap((grupo) =>
          (grupo.steps || []).map((etapa) => etapa.step)
        ) || [];

      if (preparo.length === 0 && dados.instructions) {
        const texto = limparHtml(dados.instructions);

        preparo = texto
          .split(/(?<=[.!?])\s+/)
          .filter(Boolean);
      }

      setReceitaSelecionada({
        ...receita,
        nome: dados.title || receita.nome,
        descricao: limparHtml(dados.summary),
        imagem: dados.image || receita.imagem,
        tempoPreparo: dados.readyInMinutes ?? receita.tempoPreparo,
        porcoes: dados.servings ?? receita.porcoes,
        ingredientes,
        preparo,
      });
    } catch (error) {
      console.error("Erro ao carregar detalhes:", error);

      setErroDetalhes(
        error instanceof Error
          ? error.message
          : "Não foi possível abrir essa receita."
      );
    } finally {
      setCarregandoDetalhes(false);
    }
  }

  function voltarParaLista() {
    setReceitaSelecionada(null);
    setErroDetalhes("");
  }

  return (
    <div className="home-container">
      <aside className="sidebar">
        <h2 className="logo">ReceitasJA</h2>

        <nav>
          {MENU.map((item) => (
            <button
              key={item.path}
              type="button"
              className={item.path === "/categorias" ? "active" : ""}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="logout-button"
          onClick={() => navigate("/")}
        >
          Sair da conta
        </button>
      </aside>

      <main className="main-content">
        <section className="rc">
          {!receitaSelecionada ? (
            <>
              <header className="rc__header">
                <h2 className="rc__title">
                  O que vamos cozinhar hoje?
                </h2>

                <p className="rc__subtitle">
                  Escolha uma categoria para encontrar receitas.
                </p>
              </header>

              <ul className="rc__grid">
                {CATEGORIES.map((category) => {
                  const active = category.id === selectedId;

                  return (
                    <li key={category.id}>
                      <button
                        type="button"
                        className={`rc__card${
                          active ? " rc__card--active" : ""
                        }`}
                        aria-pressed={active}
                        onClick={() => handleClick(category)}
                      >
                        <span className="rc__icon" aria-hidden="true">
                          {category.icon}
                        </span>

                        <span className="rc__name">
                          {category.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {selectedId && (
                <section className="rc__results">
                  <h2 className="rc__results-title">
                    Receitas de{" "}
                    {
                      CATEGORIES.find(
                        (category) => category.id === selectedId
                      )?.name
                    }
                  </h2>

                  {carregando && <p>Carregando receitas...</p>}

                  {erro && (
                    <p className="rc__error" role="alert">
                      {erro}
                    </p>
                  )}

                  {!carregando &&
                    receitas.length === 0 &&
                    !erro && (
                      <p>
                        Nenhuma receita encontrada nesta categoria.
                      </p>
                    )}

                  {erroDetalhes && (
                    <p className="rc__error" role="alert">
                      {erroDetalhes}
                    </p>
                  )}

                  {carregandoDetalhes && (
                    <p>Carregando detalhes da receita...</p>
                  )}

                  <div className="rc__recipes-grid">
                    {receitas.map((receita, index) => (
                      <button
                        type="button"
                        className="rc__recipe-card"
                        key={`${receita.origem}-${receita.id}-${index}`}
                        onClick={() => void abrirReceita(receita)}
                      >
                        {receita.imagem ? (
                          <img
                            src={receita.imagem}
                            alt={receita.nome}
                            className="rc__recipe-image"
                          />
                        ) : (
                          <div className="rc__recipe-placeholder">
                            Sem imagem
                          </div>
                        )}

                        <div className="rc__recipe-info">
                          <span
                            className={`rc__recipe-origin ${
                              receita.origem === "Usuário"
                                ? "rc__recipe-origin--user"
                                : "rc__recipe-origin--api"
                            }`}
                          >
                            {receita.origem === "Usuário"
                              ? "Criada por usuário"
                              : "Spoonacular"}
                          </span>

                          <h3>{receita.nome}</h3>

                          <p>
                            {receita.tempoPreparo
                              ? `${receita.tempoPreparo} minutos`
                              : "Tempo não informado"}
                          </p>

                          {receita.porcoes && (
                            <p>{receita.porcoes} porções</p>
                          )}

                          <span className="rc__recipe-link">
                            Ver receita →
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                className="rc__back"
                onClick={voltarParaLista}
              >
                ← Voltar para receitas
              </button>

              <article className="rc__detail">
                {receitaSelecionada.imagem && (
                  <img
                    src={receitaSelecionada.imagem}
                    alt={receitaSelecionada.nome}
                    className="rc__detail-image"
                  />
                )}

                <div className="rc__detail-content">
                  <span
                    className={`rc__recipe-origin ${
                      receitaSelecionada.origem === "Usuário"
                        ? "rc__recipe-origin--user"
                        : "rc__recipe-origin--api"
                    }`}
                  >
                    {receitaSelecionada.origem === "Usuário"
                      ? "Criada por usuário"
                      : "Spoonacular"}
                  </span>

                  <p className="rc__detail-category">
                    {receitaSelecionada.categoria}
                  </p>

                  <h1>{receitaSelecionada.nome}</h1>

                  {receitaSelecionada.descricao && (
                    <p className="rc__detail-description">
                      {receitaSelecionada.descricao}
                    </p>
                  )}

                  <div className="rc__detail-meta">
                    <span>
                      ◷{" "}
                      {receitaSelecionada.tempoPreparo
                        ? `${receitaSelecionada.tempoPreparo} minutos`
                        : "Tempo não informado"}
                    </span>

                    <span>
                      ♧{" "}
                      {receitaSelecionada.porcoes
                        ? `${receitaSelecionada.porcoes} porções`
                        : "Porções não informadas"}
                    </span>
                  </div>

                  <div className="rc__detail-grid">
                    <section className="rc__detail-section">
                      <h2>🥕 Ingredientes</h2>

                      {receitaSelecionada.ingredientes.length > 0 ? (
                        <ul className="rc__ingredients">
                          {receitaSelecionada.ingredientes.map(
                            (ingrediente, index) => (
                              <li key={`${ingrediente.nome}-${index}`}>
                                <strong>{ingrediente.quantidade}</strong>
                                <span>{ingrediente.nome}</span>
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>Ingredientes não informados.</p>
                      )}
                    </section>

                    <section className="rc__detail-section">
                      <h2>🍳 Modo de preparo</h2>

                      {receitaSelecionada.preparo.length > 0 ? (
                        <ol className="rc__steps">
                          {receitaSelecionada.preparo.map(
                            (etapa, index) => (
                              <li key={`etapa-${index}`}>
                                <span>{index + 1}</span>
                                <p>{etapa}</p>
                              </li>
                            )
                          )}
                        </ol>
                      ) : (
                        <p>Modo de preparo não informado.</p>
                      )}
                    </section>
                  </div>
                </div>
              </article>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
