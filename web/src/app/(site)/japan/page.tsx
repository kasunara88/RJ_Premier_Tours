import { CountryHome, countryMetadata } from "@/components/home/country-home";

export const metadata = countryMetadata("JP");

export default function JapanPage() {
  return <CountryHome code="JP" />;
}
