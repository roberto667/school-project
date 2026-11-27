// Valida os campos básicos e cria períodos acadêmicos por meio do serviço da API.
import { useState } from "react";
import { createAcademicPeriod } from "../../../Services/academicPeriodService";
import { formStyle, inputStyle, labelStyle, buttonStyle } from "../formStyle";

export default function CreateAcademicPeriodForm({ setFeedback }) {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const nomeLimpo = name.trim();

    if (!nomeLimpo) {
      setError("Informe o nome do período (ex.: 1º Semestre, 2026).");
      return;
    }

    const num = Number(number);

    if (!Number.isInteger(num) || num <= 0) {
      setError("Informe um número válido (ex.: 1, 2, 3...).");
      return;
    }

    setLoading(true);
    setError("");
    setFeedback("");

    try {
      const period = await createAcademicPeriod(nomeLimpo, num);

      setFeedback(`Período "${period.name}" (nº ${period.number}) cadastrado com sucesso!`);

      setName("");
      setNumber("");
    } catch (err) {
      setError(err.message || "Erro ao cadastrar o período.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 className="text-xl font-semibold text-gray-800">Adicionar período acadêmico</h2>

      {/* NOME */}
      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Nome do período</label>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: 1º Semestre, 2º Semestre, 2026"
          required
          className={inputStyle}
        />
      </div>

      {/* NÚMERO/ORDEM */}
      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Número (ordem)</label>

        <input
          type="number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Ex.: 1"
          min="1"
          required
          className={inputStyle}
        />
        <p className="text-xs text-gray-500">Define a ordem do período no calendário (1, 2, 3...)</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className={buttonStyle}
      >
        {loading ? "Cadastrando..." : "Cadastrar período"}
      </button>
    </form>
  );
}