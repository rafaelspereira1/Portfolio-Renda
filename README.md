# Portfolio Renda 📈

Sistema completo para rastreamento de ETFs e Renda Variável com cálculo de impostos, integração com APIs de cotações e importação de notas de corretagem.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Prisma** - ORM para SQLite
- **TailwindCSS** - Estilização com Dark Mode
- **Radix UI** - Componentes acessíveis
- **Recharts** - Gráficos interativos
- **SQLite** - Banco de dados local (dados ficam no seu computador)

## 📦 Instalação

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/Portfolio-Renda.git
cd Portfolio-Renda

# Instalar dependências
npm install

# Criar banco de dados local
npx prisma db push

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## ✨ Funcionalidades

### 📊 Dashboard

- Visão geral do portfolio com métricas principais
- Gráficos de alocação por tipo de ativo e setor
- Performance de cada ativo (lucro/prejuízo)
- Tabela detalhada de posições

### 💰 Gestão de Ativos

- Cadastro de ações, ETFs, FIIs, BDRs, REITs, Criptomoedas
- Busca automática de informações ao digitar o ticker
- Cálculo automático de preço médio ponderado
- Tracking de lucro/prejuízo por ativo

### 📈 Integração com API de Cotações

O sistema integra com a **Yahoo Finance API** para buscar cotações em tempo real:

- **Busca automática ao cadastrar**: Ao digitar o ticker, o sistema busca automaticamente nome e preço atual
- **Atualização em lote**: Botão "Buscar Cotações" atualiza todos os ativos de uma vez
- **Atualização automática**: Sistema verifica a cada 30 minutos e atualiza cotações se passaram 6 horas
- **Status na sidebar**: Indicador mostra última atualização e permite forçar atualização manual

> ⚠️ A API do Yahoo Finance é gratuita e não requer autenticação. Para ativos brasileiros, o sistema adiciona automaticamente o sufixo `.SA`.

### 📥 Importação de Notas de Corretagem

#### Banco Inter

O sistema suporta importação automática de notas de corretagem do **Banco Inter**:

1. Faça o download da nota de corretagem no formato XLS no app/site do Inter
2. Acesse a página "Importar" no menu lateral
3. Selecione o arquivo XLS
4. Clique em "Importar Nota de Corretagem"

O sistema irá:

- ✅ Ler todas as transações da nota (compras e vendas)
- ✅ Criar automaticamente ativos que não existem
- ✅ Buscar cotação atual para novos ativos
- ✅ Detectar tipo de ativo (FII, ETF, BDR, Ação) pelo ticker
- ✅ Registrar todas as transações com data e valores corretos

> 💡 **Dica**: O número da nota é salvo nas observações de cada transação para referência futura.

### 📊 Transações

- Registro manual de compras e vendas
- Importação automática via nota de corretagem
- Histórico completo com filtros
- Cálculo automático do valor total

### 🧮 Cálculo de Impostos

- **Ações (Swing Trade)**: 15% sobre lucro. Isento se vendas ≤ R$ 20.000/mês
- **Day Trade**: 20% sobre lucro (sem isenção)
- **FIIs**: 20% sobre lucro em vendas (sem isenção)
- **ETFs**: Mesmo tratamento de ações
- **BDRs**: 15% sobre lucro (sem isenção dos R$ 20.000)
- Compensação automática de prejuízos acumulados

### 💾 Backup e Restauração

- Exportação completa em JSON
- Restauração de backup com merge de dados
- Dados ficam 100% locais no seu computador

### 🌙 Dark Mode

- Alternância entre tema claro e escuro
- Detecta preferência do sistema automaticamente
- Persiste escolha do usuário

## 🔒 Segurança e Privacidade

Seus dados financeiros são **100% locais**:

- ✅ Banco SQLite armazenado apenas no seu computador (`prisma/portfolio.db`)
- ✅ Nenhum dado é enviado para servidores externos (exceto chamadas à API de cotações)
- ✅ Arquivo `.gitignore` configurado para nunca enviar dados sensíveis
- ✅ Notas de corretagem (XLS) também são ignoradas pelo git

### Arquivos protegidos pelo .gitignore

```text
*.db              # Bancos de dados
*.sqlite          # Bancos de dados
prisma/*.db       # Banco local do Prisma
*.xls, *.xlsx     # Notas de corretagem
.env*             # Variáveis de ambiente
portfolio_backup_*.json  # Arquivos de backup
```

## 📁 Estrutura do Projeto

```text
Portfolio-Renda/
├── app/                    # Páginas e APIs (Next.js App Router)
│   ├── api/               # Rotas da API
│   │   ├── assets/        # CRUD de ativos
│   │   ├── transactions/  # CRUD de transações
│   │   ├── quotes/        # Integração Yahoo Finance
│   │   └── import/        # Importação de notas
│   ├── ativos/            # Página de gestão de ativos
│   ├── transacoes/        # Página de transações
│   ├── impostos/          # Página de cálculo de impostos
│   ├── import/            # Página de importação
│   └── backup/            # Página de backup
├── components/            # Componentes React reutilizáveis
│   ├── ui/               # Componentes de UI (Shadcn)
│   ├── sidebar.tsx       # Menu lateral
│   ├── theme-toggle.tsx  # Botão de dark mode
│   └── auto-update-status.tsx  # Status de atualização
├── lib/                   # Utilitários e serviços
│   ├── services/         # Serviços de integração
│   │   ├── quote-service.ts      # API Yahoo Finance
│   │   └── inter-import-service.ts  # Parser XLS Inter
│   └── hooks/            # React hooks customizados
├── prisma/               # Schema e banco de dados
│   └── schema.prisma     # Definição do banco
└── package.json
```

## 🔧 Scripts Disponíveis

```bash
npm run dev       # Inicia servidor de desenvolvimento
npm run build     # Compila para produção
npm run start     # Inicia servidor de produção
npx prisma studio # Abre interface visual do banco de dados
```

## 📊 Modelos de Dados

| Modelo | Descrição |
| ------ | --------- |
| Asset | Ativos cadastrados (ações, FIIs...) |
| Transaction | Compras e vendas |
| CurrentPrice | Cotação atual de cada ativo |
| Dividend | Dividendos e proventos |
| Tax | Impostos calculados |
| AccumulatedLoss | Prejuízos acumulados por tipo |

## 🛣️ Roadmap

- [x] Dashboard com métricas
- [x] Gestão de ativos
- [x] Registro de transações
- [x] Cálculo de impostos
- [x] Backup/Restauração
- [x] Dark Mode
- [x] Integração Yahoo Finance (cotações)
- [x] Atualização automática de preços (6h)
- [x] Importação Banco Inter
- [ ] Importação outras corretoras (XP, Clear, Rico)
- [ ] Gráficos de evolução patrimonial
- [ ] Relatório anual para IR
- [ ] Notificações de imposto a pagar

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

**Desenvolvido com ❤️ para investidores brasileiros**
