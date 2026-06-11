import { OrderView } from "@/components/blocks/OrderView";

export function generateMetadata({ params }: { params: { id: string } }) {
  return { title: `Заявка ${params.id}` };
}

export default function OrderPage({ params }: { params: { id: string } }) {
  return <OrderView id={params.id} />;
}
