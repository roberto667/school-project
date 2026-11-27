// Reúne estilos compartilhados para manter formulários de gestão consistentes.
export const formStyle = {
  display: "flex",
  width: "100%",
  maxWidth: "28rem",
  flexDirection: "column",
  gap: "1rem",
  borderRadius: "1rem",
  backgroundColor: "#ffffff",
  padding: "1.5rem",
  boxShadow:
    "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
};

export const inputStyle =
  "w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500";

export const labelStyle = "text-sm font-medium text-gray-700";

export const buttonStyle =
  "cursor-pointer rounded-lg bg-blue-600 p-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";
