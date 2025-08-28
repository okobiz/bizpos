import { TradingItemSelector } from "./item-selector";
import { Navbar } from "@/components/admin-panel/navbar";

export default function TradingPage() {
  return (
    <>
      <Navbar title="Trading" />
      <TradingItemSelector />
    </>
  );
}
