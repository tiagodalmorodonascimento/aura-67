# NEXO

Portal pessoal de organização com uma área chamada Instinto.

## Executar
Use Node.js 22.13 ou superior. Na pasta do projeto, execute `npm install` e `npm run dev`. Abra http://localhost:3000. Para compilar, execute `npm run build`.

## Áreas
- Workspace, tarefas, calendário, anotações, post-its e assistente local vêm da base Nexo.
- Instinto adapta o modelo de plano comportamental do Aura 67 com identidade, rotina, ação mínima, obstáculos, registros diários e reflexões.
- Configurações inclui a paleta adaptada do Aura 67 e alternância de tema.

## Dados
Os dados são salvos neste navegador. Em Configurações, exporte ou importe uma cópia JSON, incluindo Instinto e preferências. A importação substitui os dados locais após confirmação.

## Cópias no Supabase
Há uma integração manual pelo terminal. Configure DATABASE_URL em uma cópia local de `.env.example` chamada `.env.local`. Use a conexão Transaction pooler do seu projeto Supabase. Opcionalmente altere NEXO_WORKSPACE_ID para identificar outra cópia.

Depois de exportar uma cópia no aplicativo, execute `npm run cloud:push -- caminho/para/nexo-backup.json`. O envio substitui a cópia anterior do mesmo identificador. Para baixar, execute `npm run cloud:pull -- nexo-restaurado.json` e importe o arquivo no aplicativo. O arquivo de destino precisa ser novo.

## Limitações
O login e a autenticação do Aura 67 não foram integrados. A sincronização automática entre dispositivos e a migração dos dados existentes do Aura também estão pendentes. A integração com um banco Supabase real não foi testada. Nenhum domínio ou projeto Vercel foi alterado.

Os projetos originais foram preservados.
