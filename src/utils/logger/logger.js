import { theme } from './logs.theme.js';

export const logger = {
  info: (message) => {
    console.log(`${theme.primary('[INFO]')} [${theme.getTime()}] ${message}`);
  },

  success: (message) => {
    console.log(`${theme.success('[SUCESSO]')} [${theme.getTime()}] ${message}`);
  },

  warn: (message) => {
    console.log(`${theme.warning('[AVISO]')} [${theme.getTime()}] ${message}`);
  },

  error: (message, details = null) => {
    console.log(theme.error('\n---- [Erro Encontrado] ----'));
    console.log(`${theme.error('Mensagem:')} ${message}`);
    if (details) {
      console.log(`${theme.error('Detalhes:')} ${typeof details === 'object' ? JSON.stringify(details, null, 2) : details}`);
    }
    console.log(theme.error('--------------------------------------\n'));
  },

  request: (method, url, ip) => {
    console.log(`${theme.primary(`[${method.toUpperCase()}]`)} [${theme.getTime()}] ${url} - IP: ${ip}`);
  },

  response: (method, url, statusCode, code = null) => {
    const isSuccess = statusCode < 400;
    const statusTag = isSuccess 
      ? theme.success(`RESPOSTA [CONCLUÍDO] (${statusCode})`)
      : theme.error(`RESPOSTA [ERRO] (${statusCode})`);

    const codeInfo = code ? ` - Code: ${code}` : '';
    console.log(`${theme.primary(`[${method.toUpperCase()}]`)} ${url} -> ${statusTag}${codeInfo}`);
  }
};
