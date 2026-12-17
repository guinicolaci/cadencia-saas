# Cadência — SaaS B2B de Faturamento, Assinaturas e MRR

Painel SaaS completo de gestão de receita recorrente construído com **React 19, TypeScript, Tailwind CSS v4, Radix UI e shadcn/ui**, com cálculo dinâmico de **MRR**, **ARR**, **ARPU**, **Receita em Risco**, gráfico de evolução mensal, tabela filtrável de assinaturas e simulação de planos mensal/anual.

---

## Demonstração em funcionamento

### Fluxo interativo (métricas de MRR, assinaturas e gestão de planos)

![Demonstração Cadência SaaS](docs/demo-desktop.gif)

### Capturas reais (Computador e Celular)

| Computador (`1440×900`) | Celular (`390×844`) |
| --- | --- |
| ![Cadência Desktop](docs/preview-desktop.png) | ![Cadência Mobile](docs/preview-mobile.png) |

### Catálogo de planos e gestão de cobrança

![Planos e cobrança anual com Switch Radix](docs/feature-plans.png)

---

## Funcionalidades

- **KPIs financeiros ao vivo:** `MRR Ativo`, `ARR Anualizado`, `Ticket Médio (ARPU)` e `Receita em Risco` recalculados em tempo real a cada ação.
- **Gestão real de assinaturas (Radix Dialog):** crie novos clientes B2B, faça upgrade/downgrade de plano (`Starter`, `Growth`, `Scale`, `Enterprise`), reprocessse faturas inadimplentes para recuperar MRR ou cancele assinaturas — tudo salvo em `localStorage`.
- **Evolução de MRR & Receita por Tier:** gráfico comparativo dos últimos 6 meses e barras de participação por plano sincronizados com a tabela.
- **Catálogo de Pricing:** alternância entre cobrança mensal e anual (-20%) usando **Radix Switch**.

## Stack técnica

- **React 19** + **TypeScript** + **Vite 6**
- **shadcn/ui** (`Button`, `Card`, `Badge`, `Tabs`, `Dialog`, `Input`, `Switch`, `Progress`, `Separator`) + **Radix UI** + `class-variance-authority`
- **Tailwind CSS v4** + **Lucide React**

## Como rodar localmente

```bash
npm install
npm run dev
```
