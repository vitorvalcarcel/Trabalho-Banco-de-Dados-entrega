export function extrairMensagemErro(error: any, mensagemPadrao: string): string {
  const detail = error?.response?.data?.detail;
  if (!detail) {
    return mensagemPadrao;
  }
  if (typeof detail === 'string') {
    return detail;
  }
  if (Array.isArray(detail)) {
    return detail.map(err => {
      const campo = err.loc ? err.loc[err.loc.length - 1] : '';
      if (campo === 'assunto') {
        return 'O assunto deve ter pelo menos 10 caracteres.';
      }
      return `${campo ? campo + ': ' : ''}${err.msg}`;
    }).join('\n');
  }
  return mensagemPadrao;
}
