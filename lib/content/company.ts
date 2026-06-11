/**
 * Legal entity / company requisites for the contacts page and invoices
 * (ТЗ §28 LegalEntity). // DECISION: placeholder values for the demo — resolved
 * dynamically from the real LegalEntity record at launch.
 */
export interface LegalEntity {
  name: string;
  form: string;
  regNumber: string;
  jurisdiction: string;
  address: string;
}

export const legalEntity: LegalEntity = {
  name: "VEKTOR Exchange",
  form: "Limited Liability Company",
  regNumber: "RC-2026-118420",
  jurisdiction: "Astana International Financial Centre (AIFC)",
  address: "55/17 Mangilik El Ave, Astana, 010000",
};

export const supportHours = {
  support: "Круглосуточно, без выходных",
  exchange: "По расписанию направления · крипта ↔ крипта 24/7",
  avgReply: "около 2 минут",
};
