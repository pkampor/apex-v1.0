import { PageHeader } from "@/components/ui/PageHeader";
import { OrderWizard } from "@/components/blocks/OrderWizard";
import { directionBySlug } from "@/lib/mock/fixtures";
import { brand } from "@/lib/brand/brand.config";

export const metadata = { title: "Создание заявки" };

// Server component reads the deep-link (?slug=&amount=&side=) so the client
// wizard avoids useSearchParams and the page stays simple. Falls back to the
// anchor direction when params are missing (ТЗ §11.2 BestChange referral entry).
export default function NewOrderPage({
  searchParams,
}: {
  searchParams: { slug?: string; amount?: string; side?: string };
}) {
  const slug =
    (searchParams.slug && directionBySlug(searchParams.slug)?.slug) ??
    brand.anchorDirectionSlug;
  const amount = Number(searchParams.amount);

  return (
    <>
      <PageHeader
        eyebrow="Итерация №2 · флоу заявки"
        title="Оформление обмена"
        description="Сумма, реквизиты получения и контакт. Курс фиксируется при создании заявки."
      />
      <OrderWizard
        initialSlug={slug}
        initialAmount={Number.isFinite(amount) && amount > 0 ? amount : undefined}
      />
    </>
  );
}
