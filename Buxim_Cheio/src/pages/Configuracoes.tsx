
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import "./Configuracoes.css";
import { lerUsuario, obterToken } from "../services/sessaoService";

const MENU = [
  { label: "Início", path: "/home" },
  { label: "Receitas", path: "/receitas" },
  { label: "Categorias", path: "/categorias" },
  { label: "Meus Planos", path: "/planos" },
  { label: "Meu Perfil", path: "/perfil" },
  { label: "Configurações", path: "/configuracoes" },
];

type Tema = "claro" | "escuro";

const CHAVE_TEMA = "receitasja-tema";
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function lerStorage(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function salvarStorage(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // Não faz nada se o navegador bloquear o armazenamento.
  }
}

function aplicarTema(tema: Tema) {
  document.documentElement.setAttribute("data-theme", tema);
}

function temaSalvo(): Tema {
  return lerStorage(CHAVE_TEMA) === "escuro" ? "escuro" : "claro";
}

interface SwitchProps {
  id: string;
  label: string;
  descricao: string;
  ativo: boolean;
  onChange: (valor: boolean) => void;
}

function Switch({ id, label, descricao, ativo, onChange }: SwitchProps) {
  return (
    <div className="config-linha">
      <div className="config-linha-texto">
        <label htmlFor={id}>{label}</label>
        <p>{descricao}</p>
      </div>

      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={ativo}
        className={`config-switch${ativo ? " config-switch--ativo" : ""}`}
        onClick={() => onChange(!ativo)}
      >
        <span className="config-switch-bolinha" />
      </button>
    </div>
  );
}

function Configuracoes() {
  const navigate = useNavigate();

  const [tema, setTema] = useState<Tema>(temaSalvo);

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");

  const [erroSenha, setErroSenha] = useState("");
  const [msgSenha, setMsgSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  function handleModoEscuro(ativo: boolean) {
    const novo: Tema = ativo ? "escuro" : "claro";

    setTema(novo);
    aplicarTema(novo);
    salvarStorage(CHAVE_TEMA, novo);
  }

  async function handleSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErroSenha("");
    setMsgSenha("");

    if (novaSenha.length < 6) {
      setErroSenha("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenha !== confirmaSenha) {
      setErroSenha("A confirmação não corresponde à nova senha.");
      return;
    }

    const token = obterToken();

    if (!token) {
      setErroSenha("Sua sessão expirou. Faça login novamente.");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch(
        `${API_URL}/api/conta/alterar-senha`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            senhaAtual,
            novaSenha,
            confirmarSenha: confirmaSenha,
          }),
        }
      );

      if (!resposta.ok) {
        let mensagem = "Não foi possível alterar a senha.";

        try {
          const dados = await resposta.json();
          mensagem = dados.detail || dados.message || dados.mensagem || mensagem;
        } catch {
          // Mantém a mensagem padrão.
        }

        throw new Error(mensagem);
      }

      setMsgSenha("Senha alterada com sucesso!");

      setSenhaAtual("");
      setNovaSenha("");
      setConfirmaSenha("");

    } catch (erro) {
      setErroSenha(
        erro instanceof Error
          ? erro.message
          : "Erro ao tentar alterar a senha."
      );
    } finally {
      setCarregando(false);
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
              className={item.path === "/configuracoes" ? "active" : ""}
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
            <h2>Configurações</h2>
            <p>Personalize o ReceitasJA do seu jeito.</p>
          </div>

          <div className="user-profile">
            <span>Olá, {lerUsuario()?.nome ?? "usuário"}!</span>
          </div>
        </header>

        <section className="config-card" aria-labelledby="config-aparencia">
          <h3 id="config-aparencia">Aparência</h3>

          <Switch
            id="config-modo-escuro"
            label="Modo escuro"
            descricao="Usa cores escuras em todas as telas, mais confortáveis à noite."
            ativo={tema === "escuro"}
            onChange={handleModoEscuro}
          />
        </section>

        <section className="config-card" aria-labelledby="config-seguranca">
          <h3 id="config-seguranca">Segurança</h3>

          {msgSenha && (
            <p className="config-mensagem" role="status">
              {msgSenha}
            </p>
          )}

          {erroSenha && (
            <p className="config-erro" role="alert">
              {erroSenha}
            </p>
          )}

          <form onSubmit={handleSenha}>
            <div className="config-campo">
              <label htmlFor="config-senha-atual">Senha atual</label>

              <input
                type="password"
                id="config-senha-atual"
                placeholder="Digite sua senha atual"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                required
              />
            </div>

            <div className="config-campo">
              <label htmlFor="config-nova-senha">Nova senha</label>

              <input
                type="password"
                id="config-nova-senha"
                placeholder="Crie uma nova senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div className="config-campo">
              <label htmlFor="config-confirma-senha">
                Confirmar nova senha
              </label>

              <input
                type="password"
                id="config-confirma-senha"
                placeholder="Repita a nova senha"
                value={confirmaSenha}
                onChange={(e) => setConfirmaSenha(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="config-button"
              disabled={carregando}
            >
              {carregando ? "Alterando..." : "Alterar senha"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Configuracoes;
