import { business, isVisible } from "@/config/business";
import { whatsappDisplayNumber } from "@/lib/whatsapp";

/** Who "we" are in the policies, and how to reach us about them. */
export function legalContact() {
  const { trust, contact } = business;
  const company = isVisible(trust) && trust.company ? trust.company : null;
  return {
    name: company ? company.name : "RJ Global Travels",
    regNo: company?.regNo ?? null,
    email: isVisible(contact) ? contact.email : null,
    address: isVisible(contact) ? contact.address : null,
    whatsapp: whatsappDisplayNumber(),
  };
}
