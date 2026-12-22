export type PlanKey = "starter" | "growth" | "scale" | "enterprise";
export type SubStatus = "active" | "trial" | "past_due" | "canceled";

export interface PlanDefinition {
  key: PlanKey;
  name: string;
  monthlyPrice: number;
  seatsIncluded: number;
  apiLimit: string;
  description: string;
}

export interface SubscriptionItem {
  id: string;
  company: string;
  contactEmail: string;
  plan: PlanKey;
  billingCycle: "monthly" | "annual";
  status: SubStatus;
  seats: number;
  nextInvoiceDate: string;
  paymentMethod: string;
  mrr: number;
}

export const PLANS: Record<PlanKey, PlanDefinition> = {
  starter: {
    key: "starter",
    name: "Starter",
    monthlyPrice: 290,
    seatsIncluded: 5,
    apiLimit: "50k req/mês",
    description: "Para equipes iniciais automatizando faturamento recorrente.",
  },
  growth: {
    key: "growth",
    name: "Growth",
    monthlyPrice: 890,
    seatsIncluded: 20,
    apiLimit: "500k req/mês",
    description: "Régua de cobrança inteligente, webhooks e relatórios de MRR.",
  },
  scale: {
    key: "scale",
    name: "Scale",
    monthlyPrice: 2490,
    seatsIncluded: 60,
    apiLimit: "3M req/mês",
    description: "Multi-moeda, SSO SAML, conciliação contábil e SLA dedicado.",
  },
  enterprise: {
    key: "enterprise",
    name: "Enterprise",
    monthlyPrice: 4900,
    seatsIncluded: 200,
    apiLimit: "Ilimitado",
    description: "Infraestrutura dedicada, contratos customizados e suporte 24/7.",
  },
};

export const STATUS_INFO: Record<
  SubStatus,
  {
    label: string;
    variant: "emerald" | "blue" | "amber" | "rose";
    dotClass: string;
    textClass: string;
  }
> = {
  active: {
    label: "Ativa",
    variant: "emerald",
    dotClass: "bg-teal-700",
    textClass: "text-foreground",
  },
  trial: {
    label: "Trial 14d",
    variant: "blue",
    dotClass: "bg-sky-600",
    textClass: "text-muted-foreground",
  },
  past_due: {
    label: "Inadimplente",
    variant: "amber",
    dotClass: "bg-amber-600",
    textClass: "text-amber-800",
  },
  canceled: {
    label: "Cancelada",
    variant: "rose",
    dotClass: "bg-zinc-400",
    textClass: "text-muted-foreground",
  },
};

export const INITIAL_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: "SUB-4091",
    company: "Vértice Logística",
    contactEmail: "financeiro@verticelog.com.br",
    plan: "enterprise",
    billingCycle: "annual",
    status: "active",
    seats: 84,
    nextInvoiceDate: "05/01/2027",
    paymentMethod: "Cartão ·••• 4821",
    mrr: 4900,
  },
  {
    id: "SUB-4092",
    company: "NuvemMed Clínicas",
    contactEmail: "ops@nuvemmed.io",
    plan: "scale",
    billingCycle: "monthly",
    status: "active",
    seats: 38,
    nextInvoiceDate: "28/12/2026",
    paymentMethod: "PIX Automático",
    mrr: 2490,
  },
  {
    id: "SUB-4093",
    company: "Kora Commerce",
    contactEmail: "billing@koracommerce.com",
    plan: "scale",
    billingCycle: "annual",
    status: "past_due",
    seats: 42,
    nextInvoiceDate: "14/12/2026",
    paymentMethod: "Cartão ·••• 9034",
    mrr: 2490,
  },
  {
    id: "SUB-4094",
    company: "Ateliê Dados",
    contactEmail: "admin@ateliedados.com.br",
    plan: "growth",
    billingCycle: "monthly",
    status: "active",
    seats: 14,
    nextInvoiceDate: "02/01/2027",
    paymentMethod: "Boleto Bancário",
    mrr: 890,
  },
  {
    id: "SUB-4095",
    company: "Radar Imob Tech",
    contactEmail: "contas@radarimob.com.br",
    plan: "growth",
    billingCycle: "annual",
    status: "active",
    seats: 19,
    nextInvoiceDate: "11/01/2027",
    paymentMethod: "Cartão ·••• 1152",
    mrr: 890,
  },
  {
    id: "SUB-4096",
    company: "Pulso Agrícola",
    contactEmail: "ti@pulsoagricola.com.br",
    plan: "scale",
    billingCycle: "monthly",
    status: "trial",
    seats: 12,
    nextInvoiceDate: "30/12/2026",
    paymentMethod: "Trial ativo",
    mrr: 0,
  },
  {
    id: "SUB-4097",
    company: "Studio Fio Digital",
    contactEmail: "financeiro@fiodigital.co",
    plan: "starter",
    billingCycle: "monthly",
    status: "active",
    seats: 4,
    nextInvoiceDate: "22/12/2026",
    paymentMethod: "PIX Automático",
    mrr: 290,
  },
  {
    id: "SUB-4098",
    company: "Delta Pagamentos",
    contactEmail: "cfo@deltapay.com.br",
    plan: "enterprise",
    billingCycle: "annual",
    status: "active",
    seats: 112,
    nextInvoiceDate: "19/01/2027",
    paymentMethod: "Fatura Corporativa",
    mrr: 4900,
  },
  {
    id: "SUB-4099",
    company: "Bússola RH",
    contactEmail: "financeiro@bussolarh.com",
    plan: "growth",
    billingCycle: "monthly",
    status: "past_due",
    seats: 11,
    nextInvoiceDate: "12/12/2026",
    paymentMethod: "Cartão ·••• 6720",
    mrr: 890,
  },
  {
    id: "SUB-4100",
    company: "Lumen Educação",
    contactEmail: "adm@lumenedu.com.br",
    plan: "starter",
    billingCycle: "monthly",
    status: "canceled",
    seats: 5,
    nextInvoiceDate: "—",
    paymentMethod: "Cartão ·••• 3319",
    mrr: 0,
  },
];

export function formatBRL(val: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(val);
}
