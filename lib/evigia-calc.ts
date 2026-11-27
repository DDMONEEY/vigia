import { BillingCycle, PLANS, WHATSAPP_NUMBER } from './evigia-data';

export interface CostSimulationInput {
  people: number;
  hourlyCost: number;
  unproductiveMinutesPerDay: number;
  workingDays?: number;
}

export interface CostSimulationResult {
  monthlyUnproductiveCost: number;
  profissionalMonthlyCost: number;
  estimatedRatio: number;
  formattedDuration: string;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatMinutesAsHours(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h${mins.toString().padStart(2, '0')}`;
}

export function formatBRL(value: number, showDecimals = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
  return `R$ ${formatted}`;
}

export function calculateUnproductiveCost(
  input: CostSimulationInput
): CostSimulationResult {
  const people = clampNumber(Math.round(input.people), 1, 500);
  const hourlyCost = clampNumber(input.hourlyCost, 5, 500);
  const minutes = clampNumber(input.unproductiveMinutesPerDay, 15, 360);
  const workingDays = input.workingDays ?? 21;

  const monthlyUnproductiveCost = Math.round(
    people * hourlyCost * (minutes / 60) * workingDays
  );
  const profissionalPlan = PLANS.find((p) => p.id === 'profissional')!;
  const profissionalMonthlyCost = Number(
    (people * profissionalPlan.monthlyPrice).toFixed(2)
  );
  const estimatedRatio =
    profissionalMonthlyCost > 0
      ? Math.round(monthlyUnproductiveCost / profissionalMonthlyCost)
      : 0;

  return {
    monthlyUnproductiveCost,
    profissionalMonthlyCost,
    estimatedRatio,
    formattedDuration: formatMinutesAsHours(minutes),
  };
}

export function calculateTeamTotals(machines: number, cycle: BillingCycle) {
  const safeMachines = clampNumber(Math.round(machines), 1, 500);
  return PLANS.map((plan) => {
    const unit = cycle === 'anual' ? plan.annualPrice : plan.monthlyPrice;
    const monthlyTotal = Number((unit * safeMachines).toFixed(2));
    const annualPerMachine = Number((plan.annualPrice * 12).toFixed(2));
    return {
      id: plan.id,
      name: plan.name,
      unitPrice: unit,
      monthlyTotal,
      annualPerMachine,
    };
  });
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildPlanWhatsAppUrl(
  planName: string,
  cycle: BillingCycle,
  machines: number
): string {
  const safeMachines = clampNumber(Math.round(machines), 1, 500);
  return buildWhatsAppUrl(
    `Olá! Quero testar o eVigia ${planName} (${cycle}) em ${safeMachines} máquina(s).`
  );
}

export interface TrialFormValidation {
  valid: boolean;
  nameError?: string;
  machinesError?: string;
  whatsappUrl?: string;
}

export function validateTrialForm(
  name: string,
  machinesRaw: string,
  planName = 'Profissional'
): TrialFormValidation {
  const cleanName = name.trim();
  const parsedMachines = Number.parseInt(machinesRaw, 10);

  const nameError =
    cleanName.length < 2 ? 'Informe seu nome para continuarmos.' : undefined;
  const machinesError =
    !Number.isFinite(parsedMachines) || parsedMachines < 1 || parsedMachines > 5000
      ? 'Informe uma quantidade válida de máquinas (entre 1 e 5.000).'
      : undefined;

  if (nameError || machinesError) {
    return { valid: false, nameError, machinesError };
  }

  const message = `Olá! Meu nome é ${cleanName} e quero liberar os 7 dias grátis do eVigia (${planName}) para ${parsedMachines} máquina(s).`;
  return {
    valid: true,
    whatsappUrl: buildWhatsAppUrl(message),
  };
}
