
import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { obterToken } from "../services/sessaoService";
import "./Home.css";
import "./Receitas.css";

interface Ingrediente {
  quantidade: string;
  nome: string;
}

interface Receita {
  id: number;
  nome: string;
  categoria: string;
  descricao: string;
  tempo: string;
  porcoes: number;
  dificuldade: string;
  imagem: string;
  ingredientes: Ingrediente[];
  preparo: string[];
}

interface ReceitaApi {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  imagem: string;
  tempoPreparo: number | null;
  porcoes: number;
  ingredientes: Ingrediente[];
  preparo: string[];
}

interface ReceitaSalvaApi {
  id: number;
  nome: string;
  imagem: string;
  tempoPreparo: number | null;
  porcoes: number;
}

interface CategoriaApi {
  id: number;
  nome: string;
  descricao: string;
}

const RECEITAS: Receita[] = [
  {
    id: 1,
    nome: "Lasanha à bolonhesa",
    categoria: "Massas",
    descricao: "Uma lasanha clássica, com molho bolonhesa e bastante queijo.",
    tempo: "60 min",
    porcoes: 6,
    dificuldade: "Média",
    imagem:
      "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "500 g", nome: "carne moída" },
      { quantidade: "500 g", nome: "massa para lasanha" },
      { quantidade: "2 sachês (680 g)", nome: "molho de tomate" },
      { quantidade: "1 unidade média", nome: "cebola picada" },
      { quantidade: "2 dentes", nome: "alho picado" },
      { quantidade: "300 g", nome: "muçarela fatiada" },
      { quantidade: "200 g", nome: "presunto fatiado" },
      { quantidade: "2 colheres (sopa)", nome: "óleo ou azeite" },
      { quantidade: "A gosto", nome: "sal, pimenta e cheiro-verde" },
    ],
    preparo: [
      "Aqueça o óleo em uma panela e refogue a cebola e o alho até ficarem levemente dourados.",
      "Acrescente a carne moída, tempere com sal e pimenta e cozinhe até perder a cor rosada.",
      "Junte o molho de tomate e um pouco de água. Deixe cozinhar por cerca de 10 minutos.",
      "Em um refratário, espalhe um pouco do molho e faça camadas de massa, molho, presunto e muçarela.",
      "Repita as camadas e finalize com molho e muçarela por cima.",
      "Leve ao forno preaquecido a 180 °C por aproximadamente 30 minutos, ou até a massa ficar macia e o queijo gratinar.",
    ],
  },
  {
    id: 2,
    nome: "Panqueca de frango",
    categoria: "Almoço",
    descricao: "Massa leve recheada com frango desfiado e molho de tomate.",
    tempo: "40 min",
    porcoes: 4,
    dificuldade: "Fácil",
    imagem:
      "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "1 xícara", nome: "leite" },
      { quantidade: "1 xícara", nome: "farinha de trigo" },
      { quantidade: "1 unidade", nome: "ovo" },
      { quantidade: "1 colher (sopa)", nome: "óleo" },
      { quantidade: "300 g", nome: "peito de frango cozido e desfiado" },
      { quantidade: "1/2 unidade", nome: "cebola picada" },
      { quantidade: "1 xícara", nome: "molho de tomate" },
      { quantidade: "A gosto", nome: "sal e cheiro-verde" },
    ],
    preparo: [
      "Bata o leite, a farinha, o ovo, o óleo e uma pitada de sal até formar uma massa lisa.",
      "Unte uma frigideira e coloque uma pequena porção da massa, espalhando pelo fundo.",
      "Doure dos dois lados e repita até terminar a massa. Reserve os discos.",
      "Refogue a cebola, acrescente o frango desfiado, tempere e misture um pouco do molho.",
      "Coloque o recheio no centro de cada disco, enrole e acomode em um refratário.",
      "Cubra com o restante do molho e aqueça por alguns minutos antes de servir.",
    ],
  },
  {
    id: 3,
    nome: "Salada tropical",
    categoria: "Saladas",
    descricao: "Uma combinação refrescante de folhas, frutas e molho cremoso.",
    tempo: "15 min",
    porcoes: 3,
    dificuldade: "Fácil",
    imagem:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "1 pé pequeno", nome: "alface" },
      { quantidade: "1 unidade", nome: "manga madura em cubos" },
      { quantidade: "1/2 unidade", nome: "pepino fatiado" },
      { quantidade: "10 unidades", nome: "tomates-cereja" },
      { quantidade: "1/2 xícara", nome: "milho-verde" },
      { quantidade: "3 colheres (sopa)", nome: "iogurte natural" },
      { quantidade: "1 colher (sopa)", nome: "suco de limão" },
      { quantidade: "A gosto", nome: "sal e azeite" },
    ],
    preparo: [
      "Lave e seque bem as folhas de alface. Rasgue-as em pedaços menores.",
      "Corte a manga e o pepino em cubos ou fatias e divida os tomates-cereja ao meio.",
      "Em uma travessa, misture a alface, a manga, o pepino, os tomates e o milho.",
      "Em um recipiente pequeno, misture o iogurte, o suco de limão, o sal e um fio de azeite.",
      "Regue a salada com o molho somente na hora de servir.",
    ],
  },
  {
    id: 4,
    nome: "Bolo de chocolate",
    categoria: "Sobremesas",
    descricao: "Bolo fofinho de chocolate com cobertura cremosa.",
    tempo: "50 min",
    porcoes: 8,
    dificuldade: "Fácil",
    imagem:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "2 xícaras", nome: "farinha de trigo" },
      { quantidade: "1 xícara", nome: "açúcar" },
      { quantidade: "1 xícara", nome: "chocolate em pó" },
      { quantidade: "3 unidades", nome: "ovos" },
      { quantidade: "1 xícara", nome: "leite" },
      { quantidade: "1/2 xícara", nome: "óleo" },
      { quantidade: "1 colher (sopa)", nome: "fermento químico" },
      { quantidade: "1 lata (395 g)", nome: "leite condensado para a cobertura" },
      { quantidade: "3 colheres (sopa)", nome: "chocolate em pó para a cobertura" },
    ],
    preparo: [
      "Preaqueça o forno a 180 °C e unte uma forma com manteiga e farinha.",
      "Em uma tigela, misture a farinha, o açúcar e o chocolate em pó.",
      "Adicione os ovos, o leite e o óleo. Misture até obter uma massa homogênea.",
      "Acrescente o fermento por último e mexa delicadamente.",
      "Despeje na forma e asse por cerca de 35 a 40 minutos. Faça o teste do palito.",
      "Para a cobertura, leve o leite condensado e o chocolate ao fogo baixo, mexendo até engrossar. Espalhe sobre o bolo depois de assado.",
    ],
  },
  {
    id: 5,
    nome: "Macarrão ao alho e óleo",
    categoria: "Massas",
    descricao: "Uma receita prática e saborosa para o dia a dia.",
    tempo: "20 min",
    porcoes: 2,
    dificuldade: "Fácil",
    imagem:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "250 g", nome: "macarrão de sua preferência" },
      { quantidade: "4 dentes", nome: "alho fatiado" },
      { quantidade: "4 colheres (sopa)", nome: "azeite" },
      { quantidade: "1/2 colher (chá)", nome: "sal" },
      { quantidade: "A gosto", nome: "pimenta-do-reino e cheiro-verde" },
      { quantidade: "Opcional: 2 colheres (sopa)", nome: "queijo parmesão ralado" },
    ],
    preparo: [
      "Cozinhe o macarrão em água fervente com sal, seguindo o tempo indicado na embalagem.",
      "Antes de escorrer, reserve meia xícara da água do cozimento.",
      "Em uma frigideira, aqueça o azeite em fogo baixo e doure o alho sem deixar queimar.",
      "Adicione o macarrão escorrido e misture. Acrescente um pouco da água reservada para envolver a massa.",
      "Finalize com pimenta, cheiro-verde e parmesão, se desejar. Sirva em seguida.",
    ],
  },
  {
    id: 6,
    nome: "Escondidinho de carne",
    categoria: "Almoço",
    descricao: "Purê de batata cremoso com recheio bem temperado de carne moída.",
    tempo: "55 min",
    porcoes: 5,
    dificuldade: "Média",
    imagem:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85",
    ingredientes: [
      { quantidade: "1 kg", nome: "batatas descascadas" },
      { quantidade: "500 g", nome: "carne moída" },
      { quantidade: "1/2 xícara", nome: "leite" },
      { quantidade: "2 colheres (sopa)", nome: "manteiga" },
      { quantidade: "1 unidade média", nome: "cebola picada" },
      { quantidade: "2 dentes", nome: "alho picado" },
      { quantidade: "150 g", nome: "muçarela ralada" },
      { quantidade: "A gosto", nome: "sal, pimenta e cheiro-verde" },
    ],
    preparo: [
      "Cozinhe as batatas em água com sal até ficarem bem macias. Escorra e amasse.",
      "Misture as batatas com a manteiga e o leite até formar um purê cremoso. Ajuste o sal.",
      "Refogue a cebola e o alho, acrescente a carne moída e cozinhe até dourar. Tempere a gosto.",
      "Em um refratário, espalhe metade do purê, coloque a carne e cubra com o restante do purê.",
      "Finalize com a muçarela e leve ao forno a 200 °C por cerca de 15 minutos, até gratinar.",
    ],
  },
];

const MENU = [
  { label: "Início", path: "/home" },
  { label: "Receitas", path: "/receitas" },
  { label: "Categorias", path: "/categorias" },
  { label: "Meus Planos", path: "/planos" },
  { label: "Meu Perfil", path: "/perfil" },
  { label: "Configurações", path: "/configuracoes" },
];

function Receitas() {
  const navigate = useNavigate();

  const API_URL: string =
    import.meta.env.VITE_API_URL ?? "http://localhost:8080";

  const [receitas, setReceitas] = useState<Receita[]>(RECEITAS);
  const [carregandoReceitas, setCarregandoReceitas] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState("");

  const [categoriasBanco, setCategoriasBanco] = useState<CategoriaApi[]>([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(false);
  const [erroCategorias, setErroCategorias] = useState("");

  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState("Todas");
  const [receitaSelecionada, setReceitaSelecionada] =
    useState<Receita | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [salvandoReceita, setSalvandoReceita] = useState(false);

  const [nomeNovo, setNomeNovo] = useState("");
  const [categoriaNova, setCategoriaNova] = useState("");
  const [tempoNovo, setTempoNovo] = useState("");
  const [porcoesNovas, setPorcoesNovas] = useState("2");
  const [imagemNova, setImagemNova] = useState("");
  const [ingredientesNovos, setIngredientesNovos] = useState<Ingrediente[]>([
    { quantidade: "", nome: "" },
  ]);
  const [preparoNovo, setPreparoNovo] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [erroImagem, setErroImagem] = useState("");

  // Carrega as receitas pessoais do usuário.
  useEffect(() => {
    async function carregarReceitas() {
      const token = obterToken();

      if (!token) {
        setErroCarregamento(
          "Sua sessão não foi encontrada. Faça login novamente.",
        );
        setCarregandoReceitas(false);
        return;
      }

      try {
        const resposta = await fetch(`${API_URL}/api/receitas/minhas`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!resposta.ok) {
          if (resposta.status === 401 || resposta.status === 403) {
            throw new Error("Sua sessão expirou. Faça login novamente.");
          }

          throw new Error("Não foi possível carregar suas receitas.");
        }

        const dados: ReceitaApi[] = await resposta.json();

        const receitasPersonalizadas: Receita[] = dados.map((receita) => ({
          id: receita.id,
          nome: receita.nome,
          categoria: receita.categoria,
          descricao: receita.descricao,
          tempo:
            receita.tempoPreparo !== null
              ? `${receita.tempoPreparo} min`
              : "Não informado",
          porcoes: receita.porcoes,
          dificuldade: "Personalizada",
          imagem: receita.imagem || "",
          ingredientes: receita.ingredientes || [],
          preparo: receita.preparo || [],
        }));

        setReceitas([...RECEITAS, ...receitasPersonalizadas]);
        setErroCarregamento("");
      } catch (erro) {
        console.error("Erro ao carregar receitas:", erro);
        setErroCarregamento(
          erro instanceof Error
            ? erro.message
            : "Erro ao carregar suas receitas.",
        );
      } finally {
        setCarregandoReceitas(false);
      }
    }

    void carregarReceitas();
  }, [API_URL]);

  // Carrega as categorias cadastradas no PostgreSQL.
  useEffect(() => {
    async function carregarCategorias() {
      const token = obterToken();

      if (!token) {
        setErroCategorias(
          "Sua sessão não foi encontrada. Faça login novamente.",
        );
        return;
      }

      setCarregandoCategorias(true);
      setErroCategorias("");

      try {
        const resposta = await fetch(`${API_URL}/api/categorias`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!resposta.ok) {
          if (resposta.status === 401 || resposta.status === 403) {
            throw new Error("Sua sessão expirou. Faça login novamente.");
          }

          throw new Error("Não foi possível carregar as categorias.");
        }

        const dados: CategoriaApi[] = await resposta.json();

        setCategoriasBanco(dados);
      } catch (erro) {
        console.error("Erro ao carregar categorias:", erro);

        setErroCategorias(
          erro instanceof Error
            ? erro.message
            : "Erro ao carregar as categorias.",
        );
      } finally {
        setCarregandoCategorias(false);
      }
    }

    void carregarCategorias();
  }, [API_URL]);

  const categoriasFiltro = [
    "Todas",
    ...Array.from(new Set(receitas.map((receita) => receita.categoria))),
  ];

  const receitasFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");

    return receitas.filter((receita) => {
      const correspondeCategoria =
        categoriaAtiva === "Todas" || receita.categoria === categoriaAtiva;

      const correspondeBusca =
        termo.length === 0 ||
        receita.nome.toLocaleLowerCase("pt-BR").includes(termo) ||
        receita.categoria.toLocaleLowerCase("pt-BR").includes(termo) ||
        receita.ingredientes.some((ingrediente) =>
          ingrediente.nome.toLocaleLowerCase("pt-BR").includes(termo),
        );

      return correspondeCategoria && correspondeBusca;
    });
  }, [busca, categoriaAtiva, receitas]);

  function voltarParaLista() {
    setReceitaSelecionada(null);
  }

  function limparFormulario() {
    setNomeNovo("");
    setCategoriaNova("");
    setTempoNovo("");
    setPorcoesNovas("2");
    setImagemNova("");
    setIngredientesNovos([{ quantidade: "", nome: "" }]);
    setPreparoNovo("");
    setErroFormulario("");
    setErroImagem("");
  }

  async function selecionarImagem(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
      setErroImagem("Selecione um arquivo de imagem (JPG, PNG ou WEBP).");
      evento.target.value = "";
      return;
    }

    if (arquivo.size > 12 * 1024 * 1024) {
      setErroImagem("A imagem deve ter no máximo 12 MB.");
      evento.target.value = "";
      return;
    }

    setErroImagem("");

    try {
      const bitmap = await createImageBitmap(arquivo);
      const limite = 1000;
      const escala = Math.min(
        1,
        limite / Math.max(bitmap.width, bitmap.height),
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * escala));
      canvas.height = Math.max(1, Math.round(bitmap.height * escala));

      const contexto = canvas.getContext("2d");

      if (!contexto) {
        throw new Error("Não foi possível processar a imagem.");
      }

      contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      const imagemComprimida = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(blob)
              : reject(new Error("Falha ao comprimir imagem.")),
          "image/jpeg",
          0.72,
        );
      });

      const imagemBase64 = await new Promise<string>((resolve, reject) => {
        const leitor = new FileReader();
        leitor.onload = () => resolve(String(leitor.result));
        leitor.onerror = () =>
          reject(new Error("Não foi possível ler a imagem."));
        leitor.readAsDataURL(imagemComprimida);
      });

      setImagemNova(imagemBase64);
    } catch (erro) {
      console.error(erro);
      setErroImagem(
        "Não foi possível carregar essa imagem. Tente outro arquivo.",
      );
    }

    evento.target.value = "";
  }

  function alterarIngrediente(
    index: number,
    campo: keyof Ingrediente,
    valor: string,
  ) {
    setIngredientesNovos((atuais) =>
      atuais.map((ingrediente, i) =>
        i === index ? { ...ingrediente, [campo]: valor } : ingrediente,
      ),
    );
  }

  async function salvarReceita(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErroFormulario("");

    const token = obterToken();

    if (!token) {
      setErroFormulario("Sua sessão expirou. Faça login novamente.");
      return;
    }

    const ingredientesValidos = ingredientesNovos.filter(
      (ingrediente) =>
        ingrediente.nome.trim() && ingrediente.quantidade.trim(),
    );

    const etapas = preparoNovo
      .split(/\r?\n/)
      .map((etapa) => etapa.trim())
      .filter(Boolean);

    if (!nomeNovo.trim() || !categoriaNova.trim()) {
      setErroFormulario("Preencha o nome da receita e a categoria.");
      return;
    }

    if (!imagemNova) {
      setErroFormulario("Adicione uma foto para sua receita.");
      return;
    }

    if (ingredientesValidos.length === 0) {
      setErroFormulario("Adicione pelo menos um ingrediente com quantidade.");
      return;
    }

    if (etapas.length === 0) {
      setErroFormulario("Descreva pelo menos uma etapa de preparo.");
      return;
    }

    const tempoNumerico = tempoNovo.trim()
      ? Number.parseInt(tempoNovo, 10)
      : null;

    if (
      tempoNovo.trim() &&
      (tempoNumerico === null ||
        !Number.isFinite(tempoNumerico) ||
        tempoNumerico <= 0)
    ) {
      setErroFormulario("Informe um tempo de preparo válido, em minutos.");
      return;
    }

    const porcoes = Math.max(1, Number.parseInt(porcoesNovas, 10) || 1);

    const dadosReceita = {
      nome: nomeNovo.trim(),
      descricao:
        "Receita adicionada por você. Confira os ingredientes e o modo de preparo.",
      categoria: categoriaNova,
      tempoPreparo: tempoNumerico,
      porcoes,
      imagem: imagemNova,
      ingredientes: ingredientesValidos.map((ingrediente) => ({
        nome: ingrediente.nome.trim(),
        quantidade: ingrediente.quantidade.trim(),
      })),
      preparo: etapas,
    };

    setSalvandoReceita(true);

    try {
      const resposta = await fetch(`${API_URL}/api/receitas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dadosReceita),
      });

      if (!resposta.ok) {
        const mensagem = await resposta.text();

        if (resposta.status === 401 || resposta.status === 403) {
          throw new Error("Sua sessão expirou. Faça login novamente.");
        }

        throw new Error(
          mensagem || "Não foi possível salvar a receita no banco de dados.",
        );
      }

      const receitaSalva: ReceitaSalvaApi = await resposta.json();

      const novaReceita: Receita = {
        id: receitaSalva.id,
        nome: receitaSalva.nome,
        categoria: categoriaNova,
        descricao: dadosReceita.descricao,
        tempo:
          receitaSalva.tempoPreparo !== null
            ? `${receitaSalva.tempoPreparo} min`
            : "Não informado",
        porcoes: receitaSalva.porcoes,
        dificuldade: "Personalizada",
        imagem: receitaSalva.imagem || imagemNova,
        ingredientes: ingredientesValidos,
        preparo: etapas,
      };

      setReceitas((atuais) => [...atuais, novaReceita]);
      setBusca("");
      setCategoriaAtiva("Todas");
      setReceitaSelecionada(novaReceita);
      setMostrarFormulario(false);
      limparFormulario();
    } catch (erro) {
      console.error("Erro ao salvar receita:", erro);

      setErroFormulario(
        erro instanceof Error
          ? erro.message
          : "Não foi possível salvar sua receita.",
      );
    } finally {
      setSalvandoReceita(false);
    }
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
              className={item.path === "/receitas" ? "active" : ""}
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

      <main className="main-content receitas-main">
        {mostrarFormulario ? (
          <>
            <button
              type="button"
              className="receitas-voltar"
              onClick={() => {
                setMostrarFormulario(false);
                limparFormulario();
              }}
            >
              <span aria-hidden="true">←</span> Voltar para receitas
            </button>

            <header className="receitas-cabecalho receitas-cadastro-cabecalho">
              <div>
                <p className="receitas-eyebrow">COMPARTILHE SEU SABOR</p>
                <h1>Adicionar nova receita</h1>
                <p>
                  Preencha as informações, escolha uma foto e ensine como
                  preparar seu prato.
                </p>
              </div>
            </header>

            <form className="receita-formulario" onSubmit={salvarReceita}>
              <section className="receita-form-secao">
                <div className="receita-form-secao-titulo">
                  <span aria-hidden="true">📸</span>
                  <div>
                    <h2>Foto da receita</h2>
                    <p>Escolha uma imagem para apresentar seu prato.</p>
                  </div>
                </div>

                <label className="receita-upload-area">
                  {imagemNova ? (
                    <img
                      src={imagemNova}
                      alt="Prévia da receita"
                      className="receita-upload-preview"
                    />
                  ) : (
                    <span
                      className="receita-upload-placeholder"
                      aria-hidden="true"
                    >
                      ＋
                    </span>
                  )}

                  <span className="receita-upload-texto">
                    <strong>
                      {imagemNova ? "Trocar foto" : "Adicionar foto"}
                    </strong>
                    <small>JPG, PNG ou WEBP · até 12 MB</small>
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(evento) => {
                      void selecionarImagem(evento);
                    }}
                  />
                </label>

                {erroImagem && (
                  <p className="receita-form-erro">{erroImagem}</p>
                )}
              </section>

              <section className="receita-form-secao">
                <div className="receita-form-secao-titulo">
                  <span aria-hidden="true">📝</span>
                  <div>
                    <h2>Informações da receita</h2>
                    <p>
                      Conte qual é o prato e algumas informações básicas.
                    </p>
                  </div>
                </div>

                <div className="receita-form-campos">
                  <label className="receita-campo receita-campo-largo">
                    Nome da receita *
                    <input
                      value={nomeNovo}
                      onChange={(evento) => setNomeNovo(evento.target.value)}
                      placeholder="Ex.: Bolo de cenoura"
                      required
                    />
                  </label>

                  <label className="receita-campo">
                    Categoria *
                    <select
                      value={categoriaNova}
                      onChange={(evento) =>
                        setCategoriaNova(evento.target.value)
                      }
                      required
                      disabled={
                        carregandoCategorias ||
                        categoriasBanco.length === 0
                      }
                    >
                      <option value="">
                        {carregandoCategorias
                          ? "Carregando categorias..."
                          : "Selecione uma categoria"}
                      </option>

                      {categoriasBanco.map((categoria) => (
                        <option key={categoria.id} value={categoria.nome}>
                          {categoria.nome}
                        </option>
                      ))}
                    </select>

                    {erroCategorias && (
                      <small className="receita-form-erro">
                        {erroCategorias}
                      </small>
                    )}

                    {!carregandoCategorias &&
                      !erroCategorias &&
                      categoriasBanco.length === 0 && (
                        <small className="receita-form-erro">
                          Nenhuma categoria foi encontrada no banco.
                        </small>
                      )}
                  </label>

                  <label className="receita-campo">
                    Tempo de preparo
                    <input
                      type="number"
                      min="1"
                      value={tempoNovo}
                      onChange={(evento) => setTempoNovo(evento.target.value)}
                      placeholder="Ex.: 40 minutos"
                    />
                  </label>

                  <label className="receita-campo">
                    Quantas porções?
                    <input
                      type="number"
                      min="1"
                      value={porcoesNovas}
                      onChange={(evento) =>
                        setPorcoesNovas(evento.target.value)
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="receita-form-secao">
                <div className="receita-form-secao-titulo receita-form-titulo-com-acao">
                  <div className="receita-form-secao-titulo">
                    <span aria-hidden="true">🥕</span>
                    <div>
                      <h2>Ingredientes</h2>
                      <p>
                        Informe o nome e a quantidade de cada ingrediente.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="receita-adicionar-linha"
                    onClick={() =>
                      setIngredientesNovos((atuais) => [
                        ...atuais,
                        { quantidade: "", nome: "" },
                      ])
                    }
                  >
                    ＋ Adicionar ingrediente
                  </button>
                </div>

                <div className="receita-ingredientes-form">
                  {ingredientesNovos.map((ingrediente, index) => (
                    <div
                      className="receita-ingrediente-linha"
                      key={`ingrediente-${index}`}
                    >
                      <label className="receita-campo">
                        Quantidade
                        <input
                          value={ingrediente.quantidade}
                          onChange={(evento) =>
                            alterarIngrediente(
                              index,
                              "quantidade",
                              evento.target.value,
                            )
                          }
                          placeholder="Ex.: 2 xícaras"
                        />
                      </label>

                      <label className="receita-campo">
                        Ingrediente
                        <input
                          value={ingrediente.nome}
                          onChange={(evento) =>
                            alterarIngrediente(
                              index,
                              "nome",
                              evento.target.value,
                            )
                          }
                          placeholder="Ex.: farinha de trigo"
                        />
                      </label>

                      <button
                        type="button"
                        className="receita-remover-linha"
                        onClick={() =>
                          setIngredientesNovos((atuais) =>
                            atuais.filter((_, i) => i !== index),
                          )
                        }
                        disabled={ingredientesNovos.length === 1}
                        aria-label={`Remover ingrediente ${index + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="receita-form-secao">
                <div className="receita-form-secao-titulo">
                  <span aria-hidden="true">🍳</span>
                  <div>
                    <h2>Como fazer</h2>
                    <p>
                      Escreva cada etapa em uma linha, na ordem em que deve ser
                      realizada.
                    </p>
                  </div>
                </div>

                <label className="receita-campo">
                  Modo de preparo *
                  <textarea
                    value={preparoNovo}
                    onChange={(evento) => setPreparoNovo(evento.target.value)}
                    placeholder={
                      "1. Separe e organize os ingredientes.\n2. Misture os ingredientes em uma tigela.\n3. Leve ao forno ou ao fogo até ficar pronto."
                    }
                    rows={7}
                    required
                  />
                </label>
              </section>

              {erroFormulario && (
                <p
                  className="receita-form-erro receita-form-erro-geral"
                  role="alert"
                >
                  {erroFormulario}
                </p>
              )}

              <div className="receita-form-acoes">
                <button
                  type="button"
                  className="receita-cancelar"
                  onClick={() => {
                    setMostrarFormulario(false);
                    limparFormulario();
                  }}
                  disabled={salvandoReceita}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="receita-salvar"
                  disabled={
                    salvandoReceita ||
                    carregandoCategorias ||
                    categoriasBanco.length === 0
                  }
                >
                  {salvandoReceita ? "Salvando..." : "Salvar receita"}
                </button>
              </div>
            </form>
          </>
        ) : receitaSelecionada ? (
          <>
            <button
              type="button"
              className="receitas-voltar"
              onClick={voltarParaLista}
            >
              <span aria-hidden="true">←</span> Voltar para receitas
            </button>

            <article className="receita-detalhe">
              <div className="receita-detalhe-imagem-wrap">
                {receitaSelecionada.imagem ? (
                  <img
                    className="receita-detalhe-imagem"
                    src={receitaSelecionada.imagem}
                    alt={receitaSelecionada.nome}
                  />
                ) : null}

                <span className="receita-detalhe-categoria">
                  {receitaSelecionada.categoria}
                </span>
              </div>

              <div className="receita-detalhe-conteudo">
                <header className="receita-detalhe-cabecalho">
                  <div>
                    <p className="receitas-eyebrow">MODO DE PREPARO</p>
                    <h1>{receitaSelecionada.nome}</h1>
                    <p className="receita-detalhe-descricao">
                      {receitaSelecionada.descricao}
                    </p>
                  </div>

                  <div
                    className="receita-infos"
                    aria-label="Informações da receita"
                  >
                    <span>
                      <strong>◷</strong> {receitaSelecionada.tempo}
                    </span>
                    <span>
                      <strong>♧</strong> {receitaSelecionada.porcoes} porções
                    </span>
                    <span>
                      <strong>◎</strong> {receitaSelecionada.dificuldade}
                    </span>
                  </div>
                </header>

                <div className="receita-detalhe-grade">
                  <section
                    className="receita-bloco"
                    aria-labelledby="ingredientes-titulo"
                  >
                    <div className="receita-bloco-titulo">
                      <span
                        className="receita-bloco-icone"
                        aria-hidden="true"
                      >
                        🥕
                      </span>
                      <div>
                        <h2 id="ingredientes-titulo">Ingredientes</h2>
                        <p>Tudo que você vai precisar</p>
                      </div>
                    </div>

                    <ul className="receita-ingredientes">
                      {receitaSelecionada.ingredientes.map(
                        (ingrediente, index) => (
                          <li key={`${ingrediente.nome}-${index}`}>
                            <span className="ingrediente-quantidade">
                              {ingrediente.quantidade}
                            </span>
                            <span>{ingrediente.nome}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </section>

                  <section
                    className="receita-bloco receita-preparo"
                    aria-labelledby="preparo-titulo"
                  >
                    <div className="receita-bloco-titulo">
                      <span
                        className="receita-bloco-icone"
                        aria-hidden="true"
                      >
                        🍳
                      </span>
                      <div>
                        <h2 id="preparo-titulo">Como fazer</h2>
                        <p>Siga o passo a passo</p>
                      </div>
                    </div>

                    <ol className="receita-etapas">
                      {receitaSelecionada.preparo.map((etapa, index) => (
                        <li
                          key={`${receitaSelecionada.id}-etapa-${index}`}
                        >
                          <span className="receita-etapa-numero">
                            {index + 1}
                          </span>
                          <p>{etapa}</p>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>
              </div>
            </article>
          </>
        ) : (
          <>
            <header className="receitas-cabecalho">
              <div>
                <p className="receitas-eyebrow">SEU CANTINHO NA COZINHA</p>
                <h1>Encontre sua próxima receita</h1>
                <p>
                  Pesquise pratos deliciosos e descubra como preparar cada um.
                </p>
              </div>
            </header>

            {carregandoReceitas && <p>Carregando suas receitas...</p>}

            {erroCarregamento && (
              <p className="receita-form-erro" role="alert">
                {erroCarregamento}
              </p>
            )}

            <div className="receitas-pesquisa">
              <span
                className="receitas-pesquisa-icone"
                aria-hidden="true"
              >
                ⌕
              </span>

              <label className="sr-only" htmlFor="pesquisa-receitas">
                Pesquisar receitas
              </label>

              <input
                id="pesquisa-receitas"
                type="search"
                placeholder="Pesquise pelo nome da receita ou ingrediente..."
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
              />

              {busca && (
                <button
                  type="button"
                  className="receitas-limpar-busca"
                  onClick={() => setBusca("")}
                  aria-label="Limpar pesquisa"
                >
                  ×
                </button>
              )}
            </div>

            <div
              className="receitas-filtros"
              aria-label="Filtrar por categoria"
            >
              {categoriasFiltro.map((categoria) => (
                <button
                  key={categoria}
                  type="button"
                  className={
                    categoriaAtiva === categoria
                      ? "receita-filtro ativo"
                      : "receita-filtro"
                  }
                  onClick={() => setCategoriaAtiva(categoria)}
                  aria-pressed={categoriaAtiva === categoria}
                >
                  {categoria}
                </button>
              ))}
            </div>

            <div className="receitas-lista-cabecalho">
              <div>
                <h2>Receitas para você</h2>
                <p>
                  {receitasFiltradas.length}{" "}
                  {receitasFiltradas.length === 1
                    ? "receita encontrada"
                    : "receitas encontradas"}
                </p>
              </div>
            </div>

            {!carregandoReceitas && receitasFiltradas.length > 0 ? (
              <section
                className="receitas-grade"
                aria-label="Lista de receitas"
              >
                {receitasFiltradas.map((receita) => (
                  <button
                    type="button"
                    className="receita-card"
                    key={receita.id}
                    onClick={() => setReceitaSelecionada(receita)}
                    aria-label={`Ver receita: ${receita.nome}`}
                  >
                    <div className="receita-card-imagem-wrap">
                      {receita.imagem ? (
                        <img
                          src={receita.imagem}
                          alt={receita.nome}
                          className="receita-card-imagem"
                          loading="lazy"
                        />
                      ) : null}

                      <span className="receita-card-categoria">
                        {receita.categoria}
                      </span>
                    </div>

                    <div className="receita-card-conteudo">
                      <h3>{receita.nome}</h3>
                      <p>{receita.descricao}</p>

                      <div className="receita-card-rodape">
                        <span>◷ {receita.tempo}</span>
                        <span>
                          Ver receita <strong aria-hidden="true">→</strong>
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </section>
            ) : !carregandoReceitas ? (
              <div className="receitas-vazio">
                <span aria-hidden="true">🍽️</span>
                <h3>Nenhuma receita encontrada</h3>
                <p>
                  Tente pesquisar por outro nome ou ingrediente.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setBusca("");
                    setCategoriaAtiva("Todas");
                  }}
                >
                  Limpar filtros
                </button>
              </div>
            ) : null}
          </>
        )}
      </main>

      {!mostrarFormulario && !receitaSelecionada && (
        <button
          type="button"
          className="receita-adicionar-flutuante"
          onClick={() => setMostrarFormulario(true)}
          aria-label="Adicionar uma nova receita"
        >
          <span
            className="receita-adicionar-mais"
            aria-hidden="true"
          >
            ＋
          </span>
          <span>Adicionar receita</span>
        </button>
      )}
    </div>
  );
}

export default Receitas;
