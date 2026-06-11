import { AccountOrdersList } from "@/components/blocks/AccountOrdersList";

export const metadata = { title: "Мои заявки" };

export default function AccountOrdersPage() {
  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">Мои заявки</h1>
      <p className="mb-5 text-sm text-text-dim">
        История обменов. Нажмите на заявку, чтобы открыть карточку, или повторите обмен в один тап.
      </p>
      <AccountOrdersList />
    </div>
  );
}
