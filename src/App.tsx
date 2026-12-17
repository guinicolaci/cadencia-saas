import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Check,
  CreditCard,
  DollarSign,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Progress,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/shadcn";
import {
  INITIAL_SUBSCRIPTIONS,
  PLANS,
  STATUS_INFO,
  formatBRL,
  type PlanKey,
  type SubStatus,
  type SubscriptionItem,
} from "./data/billing";

const STORAGE_KEY = "cadencia:subs:v1";

function loadSubscriptions(): SubscriptionItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SUBSCRIPTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_SUBSCRIPTIONS;
  } catch {
    return INITIAL_SUBSCRIPTIONS;
  }
}

export default function App() {
  const [subs, setSubs] = useState<SubscriptionItem[]>(loadSubscriptions);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SubStatus | "all">("all");
  const [annualPricing, setAnnualPricing] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [managingId, setManagingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New subscription state
  const [newCompany, setNewCompany] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPlan, setNewPlan] = useState<PlanKey>("growth");
  const [newSeats, setNewSeats] = useState(10);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
    } catch {
      /* ignore */
    }
  }, [subs]);

  const showNotice = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const metrics = useMemo(() => {
    const activeSubs = subs.filter((s) => s.status === "active");
    const pastDueSubs = subs.filter((s) => s.status === "past_due");
    const trialSubs = subs.filter((s) => s.status === "trial");

    const activeMrr = activeSubs.reduce((acc, s) => acc + s.mrr, 0);
    const atRiskMrr = pastDueSubs.reduce((acc, s) => acc + s.mrr, 0);
    const arr = activeMrr * 12;
    const arpu = activeSubs.length > 0 ? Math.round(activeMrr / activeSubs.length) : 0;

    return {
      activeMrr,
      atRiskMrr,
      arr,
      arpu,
      activeCount: activeSubs.length,
      pastDueCount: pastDueSubs.length,
      trialCount: trialSubs.length,
    };
  }, [subs]);

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subs.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.id} ${s.company} ${s.contactEmail} ${PLANS[s.plan].name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subs, search, statusFilter]);

  const managingSub = useMemo(
    () => subs.find((s) => s.id === managingId) ?? null,
    [subs, managingId]
  );

  const revenueSeries = useMemo(
    () => [
      { month: "Jul", value: 9800 },
      { month: "Ago", value: 11200 },
      { month: "Set", value: 12150 },
      { month: "Out", value: 12900 },
      { month: "Nov", value: 13680 },
      { month: "Dez", value: metrics.activeMrr },
    ],
    [metrics.activeMrr]
  );

  const maxRev = Math.max(15000, ...revenueSeries.map((r) => r.value));

  const handleCreateSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim()) return;
    const planDef = PLANS[newPlan];
    const maxId = subs.reduce((m, s) => {
      const n = Number.parseInt(s.id.replace("SUB-", ""), 10);
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 4100);
    const created: SubscriptionItem = {
      id: `SUB-${maxId + 1}`,
      company: newCompany.trim(),
      contactEmail:
        newEmail.trim() ||
        `financeiro@${newCompany.trim().toLowerCase().replace(/\s+/g, "")}.com.br`,
      plan: newPlan,
      billingCycle: annualPricing ? "annual" : "monthly",
      status: "active",
      seats: Math.max(1, newSeats),
      nextInvoiceDate: "17/01/2027",
      paymentMethod: "PIX Automático",
      mrr: planDef.monthlyPrice,
    };
    setSubs((prev) => [created, ...prev]);
    setNewCompany("");
    setNewEmail("");
    setCreateOpen(false);
    showNotice(`Assinatura ${created.company} ativada (+${formatBRL(created.mrr)}/mês).`);
  };

  const handleRetryCharge = (id: string) => {
    setSubs((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: "active", mrr: PLANS[s.plan].monthlyPrice }
          : s
      )
    );
    showNotice("Cobrança reprocessada com sucesso — MRR recuperado.");
    setManagingId(null);
  };

  const handleChangePlan = (id: string, plan: PlanKey) => {
    setSubs((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              plan,
              mrr: s.status === "active" || s.status === "past_due" ? PLANS[plan].monthlyPrice : 0,
            }
          : s
      )
    );
    showNotice(`Plano atualizado para ${PLANS[plan].name} (${formatBRL(PLANS[plan].monthlyPrice)}/mês).`);
  };

  const handleCancelSub = (id: string) => {
    setSubs((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: "canceled", mrr: 0, nextInvoiceDate: "—" }
          : s
      )
    );
    showNotice("Assinatura marcada como cancelada.");
    setManagingId(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-lg bg-zinc-950 text-white">
              <TrendingUp className="size-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[15px] font-semibold tracking-[-0.02em]">
                  Cadência
                </h1>
                <Badge variant="emerald">Billing v2</Badge>
              </div>
              <p className="hidden text-[12px] text-muted-foreground sm:block">
                Receita recorrente, faturas e gestão de assinaturas B2B.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSubs(INITIAL_SUBSCRIPTIONS);
                setSearch("");
                setStatusFilter("all");
                showNotice("Base de demonstração restaurada.");
              }}
            >
              <RotateCcw className="size-3.5" />
              <span className="hidden sm:inline">Restaurar</span>
            </Button>

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="size-3.5" />
                  <span>Nova assinatura</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ativar nova assinatura B2B</DialogTitle>
                  <DialogDescription>
                    O cliente entra imediatamente no cálculo de MRR, ARR e distribuição por plano.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateSub} className="mt-4 space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium">Empresa</label>
                    <Input
                      required
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="Ex: Horizonte Tecnologia Ltda"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium">
                      E-mail financeiro
                    </label>
                    <Input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="financeiro@empresa.com.br"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-[12px] font-medium">Plano</span>
                      <select
                        value={newPlan}
                        onChange={(e) => setNewPlan(e.target.value as PlanKey)}
                        className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-[13px]"
                      >
                        {(Object.keys(PLANS) as PlanKey[]).map((k) => (
                          <option key={k} value={k}>
                            {PLANS[k].name} ({formatBRL(PLANS[k].monthlyPrice)}/mês)
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12px] font-medium">Assentos</span>
                      <Input
                        type="number"
                        min="1"
                        max="500"
                        value={newSeats}
                        onChange={(e) => setNewSeats(Number(e.target.value) || 1)}
                      />
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCreateOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit">Ativar cliente</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1220px] space-y-6 px-4 py-6 sm:px-6">
        {toastMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-medium text-emerald-800">
            <Check className="size-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
                <span>MRR Ativo</span>
                <DollarSign className="size-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
                {formatBRL(metrics.activeMrr)}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5 text-[12px]">
                <Badge variant="emerald">+8,4% m/m</Badge>
                <span className="text-muted-foreground">
                  {metrics.activeCount} clientes ativos
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
                <span>ARR Anualizado</span>
                <ArrowUpRight className="size-4 text-zinc-500" />
              </div>
              <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
                {formatBRL(metrics.arr)}
              </p>
              <p className="mt-1.5 text-[12px] text-muted-foreground">
                NRR estimado: <strong className="font-mono text-foreground">112%</strong>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
                <span>Ticket Médio (ARPU)</span>
                <Users className="size-4 text-zinc-500" />
              </div>
              <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] tabular-nums">
                {formatBRL(metrics.arpu)}
              </p>
              <p className="mt-1.5 text-[12px] text-muted-foreground">
                {metrics.trialCount} em trial · conversão 42%
              </p>
            </CardContent>
          </Card>

          <Card className={metrics.atRiskMrr > 0 ? "border-amber-200 bg-amber-50/30" : ""}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between text-[12.5px] text-muted-foreground">
                <span>Receita em Risco</span>
                <AlertTriangle className="size-4 text-amber-600" />
              </div>
              <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.02em] tabular-nums text-amber-800">
                {formatBRL(metrics.atRiskMrr)}
              </p>
              <p className="mt-1.5 text-[12px] text-muted-foreground">
                {metrics.pastDueCount}{" "}
                {metrics.pastDueCount === 1 ? "fatura pendente" : "faturas pendentes"}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Main Workspace Tabs */}
        <Tabs defaultValue="overview" className="space-y-5">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral &amp; Faturas</TabsTrigger>
            <TabsTrigger value="plans">Planos &amp; Pricing</TabsTrigger>
          </TabsList>

          {/* ================= OVERVIEW & SUBSCRIPTIONS TABLE ================= */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* MRR Growth Bar Chart */}
              <Card className="lg:col-span-7">
                <CardHeader>
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <CardTitle>Evolução de MRR (últimos 6 meses)</CardTitle>
                      <CardDescription>
                        O mês atual reage ao vivo a upgrades, novas assinaturas e cobranças recuperadas.
                      </CardDescription>
                    </div>
                    <Badge variant="outline">BRL</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid h-[196px] grid-cols-6 items-end gap-3 pt-4">
                    {revenueSeries.map((pt, idx) => {
                      const heightPct = Math.max(
                        12,
                        Math.round((pt.value / maxRev) * 100)
                      );
                      const isCurrent = idx === revenueSeries.length - 1;
                      return (
                        <div
                          key={pt.month}
                          className="flex h-full flex-col items-center justify-end gap-2"
                        >
                          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                            {(pt.value / 1000).toFixed(1).replace(".", ",")}k
                          </span>
                          <div className="flex h-[132px] w-full items-end rounded-lg bg-secondary/70 p-1">
                            <div
                              className={`w-full rounded-md transition-all duration-300 ${
                                isCurrent ? "bg-emerald-600" : "bg-zinc-900"
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-medium text-foreground">
                            {pt.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Revenue Split by Plan */}
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Receita por Plano</CardTitle>
                  <CardDescription>
                    Participação de cada tier no MRR ativo atual.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(["enterprise", "scale", "growth", "starter"] as PlanKey[]).map(
                    (planKey) => {
                      const planRev = subs
                        .filter((s) => s.status === "active" && s.plan === planKey)
                        .reduce((a, b) => a + b.mrr, 0);
                      const share =
                        metrics.activeMrr > 0
                          ? Math.round((planRev / metrics.activeMrr) * 100)
                          : 0;
                      return (
                        <div key={planKey}>
                          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                            <span className="font-medium text-foreground">
                              {PLANS[planKey].name}
                            </span>
                            <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                              {formatBRL(planRev)} ({share}%)
                            </span>
                          </div>
                          <Progress value={share} />
                        </div>
                      );
                    }
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Subscriptions Table */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Assinaturas e Cobranças</CardTitle>
                    <CardDescription>
                      Clique em Gerenciar para alterar plano ou reprocessar faturas pendentes.
                    </CardDescription>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar empresa ou SUB..."
                        className="h-8 pl-8 text-[12.5px]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(["all", "active", "past_due", "trial", "canceled"] as const).map(
                        (st) => (
                          <Button
                            key={st}
                            size="sm"
                            variant={statusFilter === st ? "default" : "outline"}
                            onClick={() => setStatusFilter(st)}
                            className="h-8 px-2.5 text-[11.5px]"
                          >
                            {st === "all" ? "Todas" : STATUS_INFO[st].label}
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <div className="overflow-x-auto border-t border-border">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-border bg-muted/60 font-mono text-[11px] uppercase text-muted-foreground">
                    <tr>
                      <th className="px-5 py-2.5">Empresa</th>
                      <th className="px-4 py-2.5">Plano</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Pagamento</th>
                      <th className="px-4 py-2.5">Próx. Fatura</th>
                      <th className="px-4 py-2.5 text-right">MRR</th>
                      <th className="px-5 py-2.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredSubs.map((sub) => (
                      <tr key={sub.id} className="transition-colors hover:bg-muted/40">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-7 shrink-0 place-items-center rounded-md border border-border bg-secondary text-zinc-700">
                              <Building2 className="size-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {sub.company}
                              </p>
                              <p className="truncate font-mono text-[11px] text-muted-foreground">
                                {sub.id} · {sub.seats} assentos
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <Badge variant="outline">{PLANS[sub.plan].name}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <Badge variant={STATUS_INFO[sub.status].variant}>
                            {STATUS_INFO[sub.status].label}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[12.5px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <CreditCard className="size-3.5 text-zinc-400" />
                            {sub.paymentMethod}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-muted-foreground">
                          {sub.nextInvoiceDate}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-medium tabular-nums">
                          {sub.mrr > 0 ? formatBRL(sub.mrr) : "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setManagingId(sub.id)}
                          >
                            <Settings2 className="size-3.5" />
                            <span>Gerenciar</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* ================= PLANS & PRICING ================= */}
          <TabsContent value="plans" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
              <div>
                <h2 className="text-[15px] font-semibold">
                  Catálogo de Planos &amp; Simulador de Cobrança
                </h2>
                <p className="text-[12.5px] text-muted-foreground">
                  Alterne entre faturamento mensal e anual com 20% de desconto.
                </p>
              </div>
              <div className="flex items-center gap-2.5 text-[13px]">
                <span className={!annualPricing ? "font-medium" : "text-muted-foreground"}>
                  Mensal
                </span>
                <Switch
                  id="annual-billing"
                  checked={annualPricing}
                  onCheckedChange={setAnnualPricing}
                />
                <span className={annualPricing ? "font-medium" : "text-muted-foreground"}>
                  Anual <Badge variant="emerald">-20%</Badge>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {(Object.keys(PLANS) as PlanKey[]).map((key) => {
                const plan = PLANS[key];
                const displayPrice = annualPricing
                  ? Math.round(plan.monthlyPrice * 0.8)
                  : plan.monthlyPrice;
                const count = subs.filter(
                  (s) => s.plan === key && s.status === "active"
                ).length;

                return (
                  <Card
                    key={key}
                    className={key === "scale" ? "border-zinc-900 ring-1 ring-zinc-900" : ""}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>{plan.name}</CardTitle>
                        {key === "scale" && <Badge variant="default">Popular</Badge>}
                      </div>
                      <CardDescription>{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <span className="font-mono text-[28px] font-semibold tabular-nums">
                          {formatBRL(displayPrice)}
                        </span>
                        <span className="text-[12.5px] text-muted-foreground">/mês</span>
                      </div>

                      <Separator />

                      <ul className="space-y-2 text-[12.5px] text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <Check className="size-3.5 text-emerald-600" />
                          <span>Até {plan.seatsIncluded} assentos inclusos</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="size-3.5 text-emerald-600" />
                          <span>Limite API: {plan.apiLimit}</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="size-3.5 text-emerald-600" />
                          <span>{count} clientes ativos neste tier</span>
                        </li>
                      </ul>

                      <Button
                        variant={key === "scale" ? "default" : "outline"}
                        className="w-full"
                        onClick={() => {
                          setNewPlan(key);
                          setCreateOpen(true);
                        }}
                      >
                        Assinar cliente neste plano
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Manage Subscription Dialog */}
      <Dialog open={Boolean(managingSub)} onOpenChange={(o) => !o && setManagingId(null)}>
        {managingSub && (
          <DialogContent>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-muted-foreground">
                  {managingSub.id}
                </span>
                <Badge variant={STATUS_INFO[managingSub.status].variant}>
                  {STATUS_INFO[managingSub.status].label}
                </Badge>
              </div>
              <DialogTitle>{managingSub.company}</DialogTitle>
              <DialogDescription>{managingSub.contactEmail}</DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <span className="text-[12px] font-medium">Alterar plano</span>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(PLANS) as PlanKey[]).map((k) => (
                    <Button
                      key={k}
                      size="sm"
                      variant={managingSub.plan === k ? "default" : "outline"}
                      onClick={() => handleChangePlan(managingSub.id, k)}
                      className="justify-between"
                    >
                      <span>{PLANS[k].name}</span>
                      <span className="font-mono text-[11px] opacity-80">
                        {formatBRL(PLANS[k].monthlyPrice)}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-2">
                {managingSub.status === "past_due" || managingSub.status === "trial" ? (
                  <Button
                    variant="emerald"
                    size="sm"
                    onClick={() => handleRetryCharge(managingSub.id)}
                  >
                    <RefreshCw className="size-3.5" />
                    <span>
                      {managingSub.status === "past_due"
                        ? "Reprocessar cobrança"
                        : "Converter trial em ativa"}
                    </span>
                  </Button>
                ) : (
                  <span className="font-mono text-[12px] text-muted-foreground">
                    MRR atual: {formatBRL(managingSub.mrr)}
                  </span>
                )}

                {managingSub.status !== "canceled" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCancelSub(managingSub.id)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Cancelar assinatura
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
