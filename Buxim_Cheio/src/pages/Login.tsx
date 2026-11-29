
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");

    try {
      setCarregando(true);

      const resposta = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            senha,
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
          "E-mail ou senha incorretos."
        );
      }

      // Guarda o token e os dados do usuário no navegador.
      localStorage.setItem("token", dados.token);
      localStorage.setItem("usuario", JSON.stringify({
        id: dados.id,
        nome: dados.nome,
        email: dados.email,
      }));

      navigate("/home");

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
    <main className="login-container">
      <section className="login-card">
        <div className="login-header">
          <h1>Site de Receita</h1>
          <p>Entre na sua conta para continuar</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              type="password"
              id="senha"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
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
            className="login-button"
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="register-text">
          Ainda não tem uma conta?{" "}
          <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
