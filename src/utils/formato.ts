const formatoNumero = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function obtenerFechaLocalHoy(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function formatearUSD(valor: number): string {
  const signo = valor < 0 ? "-" : "";
  return `${signo}$${formatoNumero.format(Math.abs(valor))}`;
}

export function formatearBs(valor: number): string {
  const signo = valor < 0 ? "-" : "";
  return `${signo}Bs ${formatoNumero.format(Math.abs(valor))}`;
}
