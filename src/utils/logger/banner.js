import { theme } from './logs.theme.js';
import { config } from '../../config/index.js';

export const displayBanner = () => {
  const asciiArt = `
 ██████╗ ███████╗███████╗    ██████╗ ██████╗ ██╗
██╔════╝ ██╔════╝██╔════╝   ██╔═══██╗██╔══██╗██║
██║  ███╗█████╗  ███████╗   ██║   ██║██████╔╝██║
██║   ██║██╔══╝  ╚════██║   ██║   ██║██╔═══╝ ██║
╚██████╔╝██║     ███████║   ╚██████╔╝██║     ██║
 ╚═════╝ ╚═╝     ╚══════╝    ╚═════╝ ╚═╝     ╚═╝
`;

  const line = '--------------------------------------------------';
  const divider = '__________________________________________________';

  console.log(theme.primary(line));
  console.log(theme.primary(asciiArt));
  console.log(theme.muted(divider));
  console.log(theme.bold('Painel:'));
  console.log(`${theme.primary('Nome da API :')} ${config.API_NAME}`);
  console.log(`${theme.primary('Criador     :')} ${config.API_CREATOR}`);
  console.log(`${theme.primary('Prefixo     :')} ${config.API_PREFIX}`);
  console.log(`${theme.primary('Status      :')} ${theme.success('ONLINE')}`);
  console.log(`${theme.primary('Horário     :')} ${theme.getTime()}`);
  console.log(theme.primary(line));
  console.log('');
};
