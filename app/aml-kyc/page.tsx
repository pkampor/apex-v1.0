import { LegalDoc } from "@/components/blocks/LegalDoc";
import { amlKycDoc } from "@/lib/content/legal";

export const metadata = {
  title: "Политика AML / KYC",
  description: "Принципы AML/CFT, уровни верификации L0–L2, проверка операций и источников средств.",
};

export default function AmlKycPage() {
  return <LegalDoc doc={amlKycDoc} />;
}
