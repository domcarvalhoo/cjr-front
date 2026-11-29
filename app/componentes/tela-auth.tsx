"use client";

import { useRouter } from "next/navigation";

// estrutura comum das telas de login, recuperação e redefinição de senha:
// logo e personagem de um lado, cartão escuro com o formulário do outro
export default function TelaAuth({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  function entrarComoVisitante() {
    // garante que qualquer sessão anterior seja encerrada antes de abrir o painel
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("auth_token");
      document.cookie = "auth_token=; path=/; max-age=0";
    }

    router.refresh();
    router.push("/painel");
  }

  return (
    <main className="login-page">
      <section className="illustration-section">
        <button
          type="button"
          onClick={entrarComoVisitante}
          aria-label="Ir para o painel como visitante"
          className="logo-container cursor-pointer border-0 bg-transparent p-0"
        >
          <img
            src="/imagens-tela-inicial/LOGO-inicial.png"
            alt="STOCK.IO LOGO"
            className="logo"
          />
        </button>

        <div className="character-container">
          <img
            src="/imagens-tela-inicial/personagem-inicial.png"
            alt="Personagem STOCK.IO"
            className="character"
          />
        </div>
      </section>

      <section className="login-section">
        <div className="login-card">
          <h1>{titulo}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}