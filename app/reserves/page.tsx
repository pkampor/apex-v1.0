import { PageHeader } from "@/components/ui/PageHeader";
import { ReservesView } from "@/components/blocks/ReservesView";

export const metadata = { title: "Резервы" };

export default function ReservesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Прозрачность"
        title="Резервы сервиса"
        description="Доступный объём для выплат по направлениям. Публичный мониторинг — требование BestChange."
      />
      <ReservesView />
    </>
  );
}
