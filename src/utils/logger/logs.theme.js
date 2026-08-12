import chalk from 'chalk';

export const theme = {
  primary: chalk.hex('#FF6600'),
  success: chalk.green,
  warning: chalk.yellow,
  error: chalk.red,
  muted: chalk.gray,
  bold: chalk.bold,
  
  getTime: () => {
    return new Date().toLocaleTimeString('pt-BR', { hour12: false });
  }
};
