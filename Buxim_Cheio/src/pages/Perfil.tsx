
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { obterToken } from "../services/sessaoService";
import "./Home.css";
import "./Perfil.css";

const MENU = [
  { label: "Início", path: "/home" },
  { label: "Receitas", path: "/receitas" },
  { label: "Categorias", path: "/categorias" },
  { label: "Meus Planos", path: "/planos" },
  { label: "Meu Perfil", path: "/perfil" },
  { label: "Configurações", path: "/configuracoes" },
];

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const SUGESTOES_OBJETIVO = [
  "Emagrecimento",
  "Ganho de massa",
  "Manutenção do peso",
  "Alimentação saudável",
];

interface PerfilApi {
  nome: string;
  email: string;
  bio: string | null;
  dataNascimento: string | null;
  objetivo: string | null;
  preferencias: string | null;
}

interface Formulario {
  nome: string;
  bio: string;
  dataNascimento: string;
  objetivo: string;
  preferencias: string;
}

interface ErroApi {
  mensagem?: string;
  campos?: Record<string, string>;
}

class ErroComCampos extends Error {
  campos?: Record<string, string>;
}

function getToken(): string | null {
  return obterToken();
}

function getIniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

function formatarData(iso: string | null) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

const VAZIO: Formulario = {
  nome: "",
  bio: "",
  dataNascimento: "",
  objetivo: "",
  preferencias: "",
};

function Perfil() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [dados, setDados] = useState<Formulario>(VAZIO);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [editando, setEditando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [rascunho, setRascunho] = useState<Formulario>(VAZIO);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [mensagem, setMensagem] = useState("");

  async function chamarApi<T>(
    caminho: string,
    opcoes: RequestInit = {}
  ): Promise<T> {
    const token = getToken();

    if (!token) {
      navigate("/");
      throw new Error("Você precisa entrar na sua conta.");
    }

    let resposta: Response;

    try {
      resposta = await fetch(`${API_URL}${caminho}`, {
        ...opcoes,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...opcoes.headers,
        },
      });
    } catch {
      throw new Error("Não foi possível conectar ao servidor.");
    }

    if (resposta.status === 401 || resposta.status === 403) {
      navigate("/");
      throw new Error("Sua sessão expirou. Entre novamente.");
    }

    if (!resposta.ok) {
      const corpo: ErroApi = await resposta.json().catch(() => ({}));
      const e = new ErroComCampos(
        corpo.mensagem ?? "Erro ao falar com o servidor."
      );
      e.campos = corpo.campos;
      throw e;
    }

    return resposta.json() as Promise<T>;
  }

  function aplicarPerfil(p: PerfilApi) {
    setEmail(p.email ?? "");
    setDados({
      nome: p.nome ?? "",
      bio: p.bio ?? "",
      dataNascimento: p.dataNascimento ?? "",
      objetivo: p.objetivo ?? "",
      preferencias: p.preferencias ?? "",
    });
  }

  useEffect(() => {
    let ativo = true;

    chamarApi<PerfilApi>("/api/perfil/me")
      .then((p) => {
        if (ativo) aplicarPerfil(p);
      })
      .catch((e: Error) => {
        if (ativo) setErro(e.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  function atualizarRascunho(campo: keyof Formulario, valor: string) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }));
  }

  function handleEditar() {
    setRascunho(dados);
    setErrosCampos({});
    setMensagem("");
    setErro("");
    setEditando(true);
  }

  function handleCancelar() {
    setEditando(false);
    setErro("");
  }

  async function handleSalvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rascunho.nome.trim() === "") {
      return;
    }

    setSalvando(true);
    setErro("");
    setErrosCampos({});

    try {
      const atualizado = await chamarApi<PerfilApi>("/api/perfil/me", {
        method: "PUT",
        body: JSON.stringify({
          nome: rascunho.nome.trim(),
          bio: rascunho.bio.trim(),
          dataNascimento: rascunho.dataNascimento || null,
          objetivo: rascunho.objetivo || null,
          preferencias: rascunho.preferencias.trim(),
        }),
      });

      aplicarPerfil(atualizado);
      setEditando(false);
      setMensagem("Perfil atualizado com sucesso!");
    } catch (e) {
      if (e instanceof ErroComCampos && e.campos) {
        setErrosCampos(e.campos);
      }
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  }

  const perfilCarregado = dados.nome !== "";

  return (
    <div className="home-container">
      <aside className="sidebar">
        <h2 className="logo">NutriPlan</h2>

        <nav>
          {MENU.map((item) => (
            <button
              key={item.path}
              type="button"
              className={item.path === "/perfil" ? "active" : ""}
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
        <header className="topbar">
          <div>
            <h2>Meu Perfil</h2>
            <p>Veja e atualize os dados da sua conta.</p>
          </div>

          <div className="user-profile">
            <span>
              Olá, {dados.nome ? dados.nome.split(" ")[0] : "usuário"}!
            </span>
          </div>
        </header>

        {carregando && (
          <p className="perfil-estado">Carregando seu perfil...</p>
        )}

        {!carregando && erro && !perfilCarregado && (
          <p className="perfil-erro" role="alert">{erro}</p>
        )}

        {!carregando && perfilCarregado && (
          <>
            <section className="welcome-section perfil-resumo">
              <div className="perfil-avatar" aria-hidden="true">
                {getIniciais(dados.nome)}
              </div>

              <div className="perfil-resumo-texto">
                <h1>{dados.nome}</h1>
                <p>{email}</p>
              </div>
            </section>

            <section className="perfil-card" aria-labelledby="perfil-dados-titulo">
              <div className="perfil-card-header">
                <h3 id="perfil-dados-titulo">Dados pessoais</h3>

                {!editando && (
                  <button
                    type="button"
                    className="perfil-button perfil-button--secundario"
                    onClick={handleEditar}
                  >
                    Editar perfil
                  </button>
                )}
              </div>

              {erro && editando && (
                <p className="perfil-erro" role="alert">{erro}</p>
              )}

              {mensagem && !editando && (
                <p className="perfil-mensagem" role="status">{mensagem}</p>
              )}

              {editando ? (
                <form onSubmit={handleSalvar}>
                  <div className="perfil-campo">
                    <label htmlFor="perfil-nome">Nome completo</label>
                    <input
                      type="text"
                      id="perfil-nome"
                      placeholder="Digite seu nome"
                      value={rascunho.nome}
                      onChange={(e) => atualizarRascunho("nome", e.target.value)}
                      required
                    />
                    {errosCampos.nome && (
                      <span className="perfil-erro-campo">{errosCampos.nome}</span>
                    )}
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-email">E-mail</label>
                    <input type="email" id="perfil-email" value={email} disabled />
                    <span className="perfil-dica">
                      O e-mail identifica sua conta e não pode ser alterado aqui.
                    </span>
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-nascimento">Data de nascimento</label>
                    <input
                      type="date"
                      id="perfil-nascimento"
                      value={rascunho.dataNascimento}
                      onChange={(e) =>
                        atualizarRascunho("dataNascimento", e.target.value)
                      }
                    />
                    {errosCampos.dataNascimento && (
                      <span className="perfil-erro-campo">
                        {errosCampos.dataNascimento}
                      </span>
                    )}
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-objetivo">Objetivo alimentar</label>
                    <input
                      type="text"
                      id="perfil-objetivo"
                      list="perfil-objetivos"
                      placeholder="Ex.: Emagrecimento"
                      value={rascunho.objetivo}
                      onChange={(e) =>
                        atualizarRascunho("objetivo", e.target.value)
                      }
                    />
                    <datalist id="perfil-objetivos">
                      {SUGESTOES_OBJETIVO.map((o) => (
                        <option key={o} value={o} />
                      ))}
                    </datalist>
                    {errosCampos.objetivo && (
                      <span className="perfil-erro-campo">
                        {errosCampos.objetivo}
                      </span>
                    )}
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-preferencias">
                      Preferências e restrições alimentares
                    </label>
                    <textarea
                      id="perfil-preferencias"
                      rows={3}
                      placeholder="Ex.: sem lactose, vegetariano, não gosto de coentro"
                      value={rascunho.preferencias}
                      onChange={(e) =>
                        atualizarRascunho("preferencias", e.target.value)
                      }
                    />
                    {errosCampos.preferencias && (
                      <span className="perfil-erro-campo">
                        {errosCampos.preferencias}
                      </span>
                    )}
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-bio">Sobre você</label>
                    <textarea
                      id="perfil-bio"
                      rows={4}
                      placeholder="Conte um pouco sobre seu gosto na cozinha"
                      value={rascunho.bio}
                      onChange={(e) => atualizarRascunho("bio", e.target.value)}
                    />
                    {errosCampos.bio && (
                      <span className="perfil-erro-campo">{errosCampos.bio}</span>
                    )}
                  </div>

                  <div className="perfil-acoes">
                    <button
                      type="submit"
                      className="perfil-button"
                      disabled={salvando}
                    >
                      {salvando ? "Salvando..." : "Salvar alterações"}
                    </button>

                    <button
                      type="button"
                      className="perfil-button perfil-button--secundario"
                      onClick={handleCancelar}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="perfil-dados">
                  <div>
                    <dt>Nome completo</dt>
                    <dd>{dados.nome}</dd>
                  </div>

                  <div>
                    <dt>E-mail</dt>
                    <dd>{email}</dd>
                  </div>

                  <div>
                    <dt>Data de nascimento</dt>
                    <dd>{formatarData(dados.dataNascimento) || "Não informada."}</dd>
                  </div>

                  <div>
                    <dt>Objetivo alimentar</dt>
                    <dd>{dados.objetivo || "Não informado."}</dd>
                  </div>

                  <div>
                    <dt>Preferências e restrições</dt>
                    <dd>{dados.preferencias || "Nenhuma informada."}</dd>
                  </div>

                  <div>
                    <dt>Sobre você</dt>
                    <dd>{dados.bio || "Nenhuma descrição adicionada."}</dd>
                  </div>
                </dl>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Perfil;
