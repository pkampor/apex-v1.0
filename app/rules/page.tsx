import { LegalDoc } from "@/components/blocks/LegalDoc";
import { rulesDoc } from "@/lib/content/legal";

export const metadata = {
  title: "Правила сервиса",
  description: "Правила обмена цифровых активов: порядок обмена, фиксация курса, поздняя оплата, возвраты, резервы.",
};

export default function RulesPage() {
  return <LegalDoc doc={rulesDoc} />;
}
