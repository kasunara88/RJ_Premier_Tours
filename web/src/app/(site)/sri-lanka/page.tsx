import { CountryHome, countryMetadata } from "@/components/home/country-home";

export const metadata = countryMetadata("LK");

export default function SriLankaPage() {
  return <CountryHome code="LK" />;
}
