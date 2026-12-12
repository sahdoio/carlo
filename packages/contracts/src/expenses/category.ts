import { z } from 'zod';

export const EXPENSE_CATEGORIES = [
  'fuel',
  'preventive_maintenance',
  'corrective_maintenance',
  'insurance',
  'documentation',
  'parking',
  'toll',
  'detailing',
  'accessories',
  'financing',
  'other',
] as const;

export const ExpenseCategorySchema = z.enum(EXPENSE_CATEGORIES);
export type ExpenseCategory = z.infer<typeof ExpenseCategorySchema>;

/** Rótulos de UI em pt-BR. */
export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  fuel: 'Combustível',
  preventive_maintenance: 'Manutenção preventiva',
  corrective_maintenance: 'Manutenção corretiva',
  insurance: 'Seguro',
  documentation: 'Documentação',
  parking: 'Estacionamento',
  toll: 'Pedágio',
  detailing: 'Estética',
  accessories: 'Acessórios',
  financing: 'Financiamento',
  other: 'Outros',
};
