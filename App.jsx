import { useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const CATEGORIAS_DESPESA = [
  "Alimentação",
  "Transporte",
  "Saúde",
  "Moradia",
  "Lazer",
  "Educação",
  "Outros",
];

const CATEGORIAS_RECEITA = ["Salário", "Freelance", "Investimentos", "Outros"];

const CORES_CATEGORIA = {
  Alimentação: "#f97316",
  Transporte: "#3b82f6",
  Saúde: "#ef4444",
  Moradia: "#a855f7",
  Lazer: "#ec4899",
  Educação: "#14b8a6",
  Outros: "#64748b",
  Salário: "#22c55e",
  Freelance: "#84cc16",
  Investimentos: "#06b6d4",
};

const ICONES_CATEGORIA = {
  Alimentação: "🍽️",
  Transporte: "🚗",
  Saúde: "💊",
  Moradia: "🏠",
  Lazer: "🎮",
  Educação: "📚",
  Outros: "📦",
  Salário: "💼",
  Freelance: "💻",
  Investimentos: "📈",
};

const TRANSACOES_INICIAIS = [
  { id: 1, tipo: "receita", descricao: "Salário Maio", valor: 5800, categoria: "Salário", data: "2026-05-01" },
  { id: 2, tipo: "despesa", descricao: "Aluguel", valor: 1850, categoria: "Moradia", data: "2026-05-02" },
  { id: 3, tipo: "despesa", descricao: "Supermercado", valor: 642.5, categoria: "Alimentação", data: "2026-05-03" },
  { id: 4, tipo: "receita", descricao: "Projeto freelance", valor: 1200, categoria: "Freelance", data: "2026-05-05" },
  { id: 5, tipo: "despesa", descricao: "Uber", valor: 78.9, categoria: "Transporte", data: "2026-05-06" },
  { id: 6, tipo: "despesa", descricao: "Cinema", valor: 92, categoria: "Lazer", data: "2026-05-08" },
  { id: 7, tipo: "despesa", descricao: "Farmácia", valor: 134.2, categoria: "Saúde", data: "2026-05-10" },
  { id: 8, tipo: "despesa", descricao: "Curso online", valor: 199, categoria: "Educação", data: "2026-05-12" },
  { id: 9, tipo: "receita", descricao: "Dividendos", valor: 320, categoria: "Investimentos", data: "2026-05-14" },
  { id: 10, tipo: "despesa", descricao: "Conta de luz", valor: 187.4, categoria: "Moradia", data: "2026-04-22" },
];

const formatarMoeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatarData = (iso) => {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
};

const mesAtualISO = () => {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
};

const hojeISO = () => {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
};

export default function App() {
  const [transacoes, setTransacoes] = useState(TRANSACOES_INICIAIS);
  const [filtroTipo, setFiltroTipo] = useState("todas");
  const [mesSelecionado, setMesSelecionado] = useState(mesAtualISO());
  const [formAberto, setFormAberto] = useState(false);

  const [novoTipo, setNovoTipo] = useState("despesa");
  const [novaDescricao, setNovaDescricao] = useState("");
  const [novoValor, setNovoValor] = useState("");
  const [novaCategoria, setNovaCategoria] = useState(CATEGORIAS_DESPESA[0]);
  const [novaData, setNovaData] = useState(hojeISO());

  const mesesDisponiveis = useMemo(() => {
    const conjunto = new Set(transacoes.map((t) => t.data.slice(0, 7)));
    conjunto.add(mesAtualISO());
    return Array.from(conjunto).sort().reverse();
  }, [transacoes]);

  const transacoesDoMes = useMemo(
    () => transacoes.filter((t) => t.data.startsWith(mesSelecionado)),
    [transacoes, mesSelecionado]
  );

  const totalReceitas = useMemo(
    () =>
      transacoesDoMes
        .filter((t) => t.tipo === "receita")
        .reduce((acc, t) => acc + t.valor, 0),
    [transacoesDoMes]
  );

  const totalDespesas = useMemo(
    () =>
      transacoesDoMes
        .filter((t) => t.tipo === "despesa")
        .reduce((acc, t) => acc + t.valor, 0),
    [transacoesDoMes]
  );

  const saldo = totalReceitas - totalDespesas;

  const transacoesFiltradas = useMemo(() => {
    let lista = transacoesDoMes;
    if (filtroTipo !== "todas") {
      lista = lista.filter((t) => t.tipo === filtroTipo);
    }
    return [...lista].sort((a, b) => b.data.localeCompare(a.data));
  }, [transacoesDoMes, filtroTipo]);

  const dadosGrafico = useMemo(() => {
    const mapa = {};
    transacoesDoMes
      .filter((t) => t.tipo === "despesa")
      .forEach((t) => {
        mapa[t.categoria] = (mapa[t.categoria] || 0) + t.valor;
      });
    return Object.entries(mapa)
      .map(([nome, valor]) => ({ nome, valor }))
      .sort((a, b) => b.valor - a.valor);
  }, [transacoesDoMes]);

  const categoriasDoForm =
    novoTipo === "despesa" ? CATEGORIAS_DESPESA : CATEGORIAS_RECEITA;

  const handleTipoForm = (tipo) => {
    setNovoTipo(tipo);
    setNovaCategoria(
      tipo === "despesa" ? CATEGORIAS_DESPESA[0] : CATEGORIAS_RECEITA[0]
    );
  };

  const handleValorChange = (e) => {
    const limpo = e.target.value.replace(/[^\d.,]/g, "").replace(",", ".");
    const partes = limpo.split(".");
    const final =
      partes.length > 1 ? partes[0] + "." + partes.slice(1).join("") : limpo;
    setNovoValor(final);
  };

  const adicionarTransacao = (e) => {
    e.preventDefault();
    const valorNum = parseFloat(novoValor);
    if (!novaDescricao.trim() || !valorNum || valorNum <= 0 || !novaData) return;
    const nova = {
      id: Date.now(),
      tipo: novoTipo,
      descricao: novaDescricao.trim(),
      valor: valorNum,
      categoria: novaCategoria,
      data: novaData,
    };
    setTransacoes((prev) => [nova, ...prev]);
    setNovaDescricao("");
    setNovoValor("");
    setNovaData(hojeISO());
    setFormAberto(false);
  };

  const deletarTransacao = (id) => {
    setTransacoes((prev) => prev.filter((t) => t.id !== id));
  };

  const formatarLabelMes = (iso) => {
    const [ano, mes] = iso.split("-");
    const nomes = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
    ];
    return `${nomes[parseInt(mes, 10) - 1]} / ${ano}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 pb-28">
      <header className="px-5 pt-8 pb-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-indigo-300/80">
              Controle Financeiro
            </p>
            <h1 className="text-2xl font-bold mt-1">Minhas Finanças</h1>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 grid place-items-center text-xl shadow-lg shadow-indigo-500/30">
            💸
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 shadow-xl shadow-indigo-900/40">
          <p className="text-xs font-medium uppercase tracking-wider text-white/70">
            Saldo do mês
          </p>
          <p className="text-3xl sm:text-4xl font-bold mt-1 text-white">
            {formatarMoeda(saldo)}
          </p>
          <div className="mt-4 flex items-center gap-3 text-xs text-white/80">
            <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur">
              {formatarLabelMes(mesSelecionado)}
            </span>
            <span>{transacoesDoMes.length} transações</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="rounded-2xl bg-slate-800/60 backdrop-blur border border-slate-700/60 p-4 shadow-lg">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Receitas
            </div>
            <p className="text-lg sm:text-xl font-bold mt-2 text-emerald-300">
              {formatarMoeda(totalReceitas)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-800/60 backdrop-blur border border-slate-700/60 p-4 shadow-lg">
            <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wide">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Despesas
            </div>
            <p className="text-lg sm:text-xl font-bold mt-2 text-rose-300">
              {formatarMoeda(totalDespesas)}
            </p>
          </div>
        </div>
      </header>

      <main className="px-5 max-w-3xl mx-auto space-y-5">
        <section className="rounded-2xl bg-slate-800/50 border border-slate-700/60 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-100">Gastos por categoria</h2>
            <span className="text-xs text-slate-400">
              {dadosGrafico.length} categorias
            </span>
          </div>

          {dadosGrafico.length === 0 ? (
            <div className="h-48 grid place-items-center text-sm text-slate-400">
              Sem despesas neste mês.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dadosGrafico}
                    dataKey="valor"
                    nameKey="nome"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {dadosGrafico.map((entry) => (
                      <Cell
                        key={entry.nome}
                        fill={CORES_CATEGORIA[entry.nome] || "#64748b"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatarMoeda(v)}
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                      color: "#e2e8f0",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: "12px", color: "#cbd5e1" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-slate-800/50 border border-slate-700/60 p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <h2 className="font-semibold">Transações</h2>
            <select
              value={mesSelecionado}
              onChange={(e) => setMesSelecionado(e.target.value)}
              className="text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {mesesDisponiveis.map((m) => (
                <option key={m} value={m}>
                  {formatarLabelMes(m)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 mb-4 bg-slate-900/60 p-1 rounded-xl border border-slate-700/60">
            {[
              { v: "todas", l: "Todas" },
              { v: "receita", l: "Receitas" },
              { v: "despesa", l: "Despesas" },
            ].map((opt) => (
              <button
                key={opt.v}
                onClick={() => setFiltroTipo(opt.v)}
                className={`flex-1 text-xs sm:text-sm py-2 rounded-lg font-medium transition ${
                  filtroTipo === opt.v
                    ? "bg-indigo-500 text-white shadow shadow-indigo-500/30"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {opt.l}
              </button>
            ))}
          </div>

          {transacoesFiltradas.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Nenhuma transação encontrada.
            </div>
          ) : (
            <ul className="space-y-2">
              {transacoesFiltradas.map((t) => {
                const cor = CORES_CATEGORIA[t.categoria] || "#64748b";
                const ehReceita = t.tipo === "receita";
                return (
                  <li
                    key={t.id}
                    className="group flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-700/40 hover:border-slate-600 transition"
                  >
                    <div
                      className="w-11 h-11 rounded-xl grid place-items-center text-lg shrink-0"
                      style={{ backgroundColor: `${cor}25`, color: cor }}
                    >
                      {ICONES_CATEGORIA[t.categoria] || "📦"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-100 truncate">
                        {t.descricao}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {t.categoria} · {formatarData(t.data)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`font-bold text-sm sm:text-base ${
                          ehReceita ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {ehReceita ? "+" : "−"} {formatarMoeda(t.valor)}
                      </p>
                      <button
                        onClick={() => deletarTransacao(t.id)}
                        className="text-[10px] uppercase tracking-wide text-slate-500 hover:text-rose-400 mt-1 opacity-0 group-hover:opacity-100 transition sm:opacity-100"
                        aria-label="Excluir transação"
                      >
                        Excluir
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>

      <button
        onClick={() => setFormAberto(true)}
        className="fixed bottom-6 right-6 sm:right-1/2 sm:translate-x-[18rem] w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-xl shadow-indigo-900/40 grid place-items-center text-2xl text-white hover:scale-105 active:scale-95 transition z-40"
        aria-label="Adicionar transação"
      >
        +
      </button>

      {formAberto && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setFormAberto(false)}
        >
          <div
            className="w-full sm:max-w-md bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Nova transação</h3>
              <button
                onClick={() => setFormAberto(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 grid place-items-center text-slate-400"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>

            <form onSubmit={adicionarTransacao} className="space-y-3">
              <div className="grid grid-cols-2 gap-2 bg-slate-800/60 p-1 rounded-xl border border-slate-700/60">
                <button
                  type="button"
                  onClick={() => handleTipoForm("despesa")}
                  className={`py-2 rounded-lg text-sm font-medium transition ${
                    novoTipo === "despesa"
                      ? "bg-rose-500 text-white shadow"
                      : "text-slate-300"
                  }`}
                >
                  Despesa
                </button>
                <button
                  type="button"
                  onClick={() => handleTipoForm("receita")}
                  className={`py-2 rounded-lg text-sm font-medium transition ${
                    novoTipo === "receita"
                      ? "bg-emerald-500 text-white shadow"
                      : "text-slate-300"
                  }`}
                >
                  Receita
                </button>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Descrição
                </label>
                <input
                  type="text"
                  value={novaDescricao}
                  onChange={(e) => setNovaDescricao(e.target.value)}
                  placeholder="Ex: Almoço no restaurante"
                  required
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={novoValor}
                    onChange={handleValorChange}
                    placeholder="0,00"
                    required
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Data</label>
                  <input
                    type="date"
                    value={novaData}
                    onChange={(e) => setNovaData(e.target.value)}
                    required
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Categoria
                </label>
                <select
                  value={novaCategoria}
                  onChange={(e) => setNovaCategoria(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {categoriasDoForm.map((c) => (
                    <option key={c} value={c}>
                      {ICONES_CATEGORIA[c]} {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 font-semibold text-white shadow-lg shadow-indigo-900/40 hover:opacity-95 active:scale-[.99] transition"
              >
                Adicionar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
