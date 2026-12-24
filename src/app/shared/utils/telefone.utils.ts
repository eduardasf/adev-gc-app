export function extrairDigitosSemDdi(valor: string): string {
  let digitos = (valor ?? '').replace(/\D/g, '');
  if (digitos.startsWith('55') && digitos.length > 11) {
    digitos = digitos.slice(2);
  } else if (digitos.startsWith('55') && digitos.length === 12) {
    digitos = digitos.slice(2);
  }
  return digitos.slice(0, 11);
}

export function formatarTelefone(valor: string): string {
  const d = extrairDigitosSemDdi(valor);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7, 11)}`;
}

export function paraNumeroComDdi55(valor: string): string {
  const d = extrairDigitosSemDdi(valor);
  return d ? `55${d}` : '';
}
