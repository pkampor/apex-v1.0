import { PageHeader } from "@/components/ui/PageHeader";
import { RatesView } from "@/components/blocks/RatesView";
import { directions } from "@/lib/mock/fixtures";

export const metadata = { title: "Курсы" };

export default function RatesPage() {
  const count = directions.filter((d) => d.status === "ACTIVE").length;
  return (
    <>
      <PageHeader
        eyebrow="Витрина"
        title="Курсы обмена"
        description={`${count} активных направлений. Курсы обновляются в реальном времени — нажмите на строку, чтобы перейти к обмену.`}
      />
      <RatesView />
    </>
  );
}
