<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=8A2BE2&height=200&section=header&text=BASE%20API&fontSize=80&fontColor=ffffff&desc=Fundação%20Escalável%20para%20Microserviços&descAlign=50&descAlignY=70" width="100%"/>
  
  <br><br>
  
  ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
  ![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
  ![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
  ![JWT](https://img.shields.io/badge/JWT-8A2BE2?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
  ![Zod](https://img.shields.io/badge/Zod-3068b7?style=for-the-badge&logo=zod&logoColor=white)

  <h3> 🔮 Escalável • Estável • Organizada • Rápida 🔮 </h3>
</div>

---

## 🌌 Filosofia da Base

A **Base API** foi idealizada com um único propósito: ser o alicerce absoluto para o desenvolvimento de qualquer serviço ou módulo futuro. 

Nossa filosofia de design se baseia em quatro pilares fundamentais:
- 🧩 **Modularidade Absoluta:** Divisão lógica clara entre *Routes*, *Controllers*, *Services*, e *Middlewares*.
- 🚀 **Performance e Leveza:** Ausência de códigos extensos e repetições (DRY). Cada função tem um escopo único.
- 🛡️ **Estabilidade & Segurança:** Implementação rigorosa de validações (Zod), controle de tráfego (Rate Limit) e proteção contra vulnerabilidades (Helmet/CORS).
- 🛠️ **Facilidade de Manutenção:** Estrutura limpa, padronizada e altamente previsível, pensada na experiência do desenvolvedor (DX).

---

## 🛠️ Stack Tecnológico

Uma seleção minuciosa das melhores ferramentas modernas do ecossistema Node:

| Camada | Tecnologia | Propósito |
|:---|:---|:---|
| **Core** | `Node.js` + `Express` | Roteamento HTTP e processamento base de requisições. |
| **Banco de Dados** | `PostgreSQL` | Banco de dados relacional sólido e confiável. |
| **ORM** | `Prisma (Adapter-PG)` | Mapeamento e consultas ao banco com tipagem e segurança. |
| **Segurança** | `Helmet`, `CORS`, `Bcryptjs` | Proteção de headers, controle de origens e hash de senhas. |
| **Autenticação** | `JWT` (JSON Web Token) | Sistema de tokens de acesso (15m) e Refresh tokens (7d). |
| **Validação** | `Zod` | Validação de Schemas estruturados e precisos para DTOs. |
| **Tráfego** | `express-rate-limit` | Prevenção contra abusos de requisição e ataques DDoS. |
| **Testes** | `Vitest` + `Supertest` | Testes automatizados rápidos e eficientes. |

---

## 🧬 Estrutura e Arquitetura do Sistema

A API segue uma arquitetura multicamadas inspirada no padrão MVC com a adição de **Services**, focando na separação de responsabilidades (SoC).

```mermaid
graph TD
    A[Client Request] -->|HTTP/REST| B(Express Router)
    B --> C{Middlewares}
    C -->|Auth / Rate Limit / Logs| D[Controllers]
    D -->|Zod Validation| E[Services / Business Logic]
    E --> F[Prisma ORM]
    F --> G[(PostgreSQL)]
    
    style A fill:#1a1a2e,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style B fill:#16213e,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style C fill:#0f3460,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style D fill:#1a1a2e,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style E fill:#e94560,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style F fill:#16213e,stroke:#8A2BE2,stroke-width:2px,color:#fff
    style G fill:#0f3460,stroke:#8A2BE2,stroke-width:2px,color:#fff
```

### 📂 Árvore de Diretórios (Resumo)
```text
📦 src
 ┣ 📂 config       # Configurações de ambiente, Prisma e Segurança
 ┣ 📂 controllers  # Controladores de requisições e respostas HTTP
 ┣ 📂 database     # Scripts de inicialização e seeds do BD
 ┣ 📂 errors       # Sistema centralizado de erros e AppError customizado
 ┣ 📂 middlewares  # Interceptadores (Auth, Log, Rate-Limit, Roles)
 ┣ 📂 routes       # Definição dos endpoints REST
 ┣ 📂 schemas      # Schemas Zod para validação de payload
 ┣ 📂 services     # Regras de negócio e comunicação com ORM
 ┗ 📂 utils        # Funções utilitárias (Data, Logger com Cores, Formatadores)
```

---

## 🌐 Endpoints Principais

A API é dividida nos seguintes módulos. Prefixo global: `/api/nfs/`

<details>
<summary><b>🟢 Módulo Health</b></summary>
<br>

| Método | Rota | Descrição | Auth |
|:---:|:---|:---|:---:|
| `GET` | `/health` | Verifica a integridade e status da API. | Livre |
</details>

<details>
<summary><b>🔐 Módulo Auth</b></summary>
<br>

| Método | Rota | Descrição | Auth |
|:---:|:---|:---|:---:|
| `POST` | `/auth/login` | Autentica usuário e retorna Tokens. | Livre |
| `POST` | `/auth/refresh`| Atualiza os tokens usando um Refresh Token. | Livre |
| `POST` | `/auth/logout` | Invalida a sessão do usuário. | JWT |
</details>

<details>
<summary><b>🧑‍💻 Módulo Users</b></summary>
<br>

| Método | Rota | Descrição | Auth |
|:---:|:---|:---|:---:|
| `POST` | `/users` | Cria uma nova conta de usuário. | Livre |
| `GET` | `/users/me` | Retorna dados do usuário autenticado. | JWT |
| `PUT` | `/users/me` | Atualiza dados do usuário autenticado. | JWT |
| `GET` | `/users` | Lista todos os usuários. | Admin |
| `DELETE`| `/users/:id` | Deleta um usuário do sistema. | Admin |
</details>

<details>
<summary><b>🔑 Módulo API Keys</b></summary>
<br>

| Método | Rota | Descrição | Auth |
|:---:|:---|:---|:---:|
| `POST` | `/api-keys` | Gera uma nova API Key baseada no plano. | JWT |
| `GET` | `/api-keys` | Lista as chaves ativas do usuário. | JWT |
| `DELETE`| `/api-keys/:id`| Revoga uma API Key. | JWT |
</details>

---

## 🚨 Regras de Negócio e Segurança

1. **Gestão de Acesso:** O sistema opera com JWT dinâmico. O `accessToken` possui vida curta (15 minutos), enquanto o `refreshToken` dura 7 dias, garantindo segurança contra roubo de tokens sem prejudicar a UX.
2. **Autorização (RBAC):** Os usuários possuem papéis (`Role`: `USER`, `CREATOR`, `ADMIN`). Endpoints vitais (como deleção e listagem em massa) são blindados pelo middleware de `role.middleware.js`.
3. **Contenção de Abuso:** O pacote `express-rate-limit` restringe as tentativas lógicas para proteger o banco. O fluxo de login permite um máximo de 10 requisições por hora, e chamadas globais até 100 requisições em 15 minutos (customizáveis por plano via `plans.config.js`).
4. **Sistema de Erros Uniforme:** Qualquer falha na lógica lança uma classe customizada `AppError`. O `error.middleware.js` intercepta a falha e a formata em um JSON amigável contendo `code`, `message` e o padrão HTTP correspondente.

---

## 🎨 Log e Monitoramento Tecnológico

A API conta com um módulo utilitário de terminal customizado (`utils/logger/banner.js` e `logs.theme.js`) que usa o pacote `chalk` para exibir status coloridos, requisições HTTP e erros interceptados, com uma interface cyberpunk estilosa.

---

## 📜 Como Foi Criada

Esta base nasceu da necessidade de padronizar projetos Node.js, eliminando o *boilerplate* constante. 
Ela começou estruturando as dependências principais (`express`, `prisma`, `zod`). Em seguida, implementou-se o Prisma via `schema.prisma` estabelecendo os relacionamentos cruciais (Usuários e suas chaves de API). Por fim, o projeto foi dividido na arquitetura `Routes -> Controllers -> Services`, injetando middlewares de segurança e um poderoso sistema global de erros para capturar falhas elegantemente.

---

<div align="center">
  <br>
  <code>Desenvolvido com excelência técnica e foco em performance.</code>
  <br><br>
  <b>© Ryckz Dev.</b>
  <br>
  <p style="font-size: 10px; color: #8A2BE2;">2026</p>
</div>
