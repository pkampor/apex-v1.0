import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewsView } from "@/components/blocks/ReviewsView";

export const metadata = { title: "Отзывы" };

export default function ReviewsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Доверие"
        title="Отзывы клиентов"
        description="Объединённая лента с отметкой источника — BestChange и сайт. Один отзыв на заявку, сервис может отвечать публично."
      />
      <ReviewsView />
    </>
  );
}
