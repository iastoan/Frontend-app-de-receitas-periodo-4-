
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cadastro.css";

function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  async function handleCadastro(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    try {
      setCarregando(true);

      const resposta = await fetch(
        "http://localhost:8080/api/auth/cadastro",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nome: nome.trim(),
            email: email.trim(),
            senha,
            confirmarSenha,
          }),
        }
      );

      const textoResposta = await resposta.text();

      let dados: any = {};

      if (textoResposta) {
        try {
          dados = JSON.parse(textoResposta);
        } catch {
          dados = {};
        }
      }

      if (!resposta.ok) {
        throw new Error(
          dados.detail ||
          dados.message ||
          dados.error ||
          textoResposta ||
          `Erro ao realizar cadastro. Código: ${resposta.status}`
        );
      }

      alert("Conta criada com sucesso!");
      navigate("/");
    } catch (error) {
      if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro("Erro ao conectar com o servidor.");
      }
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
              placeholder="Crie uma senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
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
              required
            />
          </div>

          {erro && (
            <p role="alert" style={{ color: "red" }}>
              {erro}
            </p>
          )}

          <button
            type="submit"
            className="cadastro-button"
            disabled={carregando}
          >
            {carregando ? "Cadastrando..." : "Criar conta"}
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
