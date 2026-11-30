
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cadastro.css";
import { authService } from "../services/authService";

function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  async function handleCadastro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    if (
      nome.trim() === "" ||
      email.trim() === "" ||
      senha.trim() === "" ||
      confirmarSenha.trim() === ""
    ) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não são iguais.");
      return;
    }

    setCarregando(true);

    try {
      await authService.cadastrar(
        nome.trim(),
        email.trim(),
        senha,
        confirmarSenha
      );

      alert("Cadastro realizado com sucesso! Agora faça seu login.");
      navigate("/");
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível criar a conta."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="cadastro-container">
      <section className="cadastro-card">
        <div className="cadastro-header">
          <h1>Criar conta</h1>
          <p>Faça seu cadastro no ReceitasJA</p>
        </div>

        <form onSubmit={handleCadastro}>
          <div className="form-group">
            <label htmlFor="nome">Nome completo</label>
            <input
              type="text"
              id="nome"
              placeholder="Digite seu nome"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cadastro-email">E-mail</label>
            <input
              type="email"
              id="cadastro-email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cadastro-senha">Senha</label>
            <input
              type="password"
              id="cadastro-senha"
              placeholder="Crie uma senha (mínimo 6 caracteres)"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              minLength={6}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmar-senha">Confirmar senha</label>
            <input
              type="password"
              id="confirmar-senha"
              placeholder="Digite sua senha novamente"
              value={confirmarSenha}
              onChange={(event) => setConfirmarSenha(event.target.value)}
              minLength={6}
              required
            />
          </div>

          {erro && (
            <p
              role="alert"
              style={{
                color: "#9b2c20",
                fontSize: "14px",
                margin: "12px 0 16px",
              }}
            >
              {erro}
            </p>
          )}

          <button
            type="submit"
            className="cadastro-button"
            disabled={carregando}
          >
            {carregando ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p className="cadastro-login">
          Já possui uma conta? <Link to="/">Entrar</Link>
        </p>
      </section>
    </main>
  );
}

export default Cadastro;
