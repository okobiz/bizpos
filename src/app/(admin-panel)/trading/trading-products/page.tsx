import { Navbar } from "@/components/admin-panel/navbar";
import TradingForm from "./trading-form";
import { Card, CardHeader } from "@/components/ui/card";
import { TradingProductsTable } from "./table";
import { getTradingProducts } from "@/services/trading-products";

export const revalidate = 0;

export default async function TradingProductsPage() {
  const tradingProducts = await getTradingProducts();
  return (
    <>
      <Navbar title="Trading" />
      <TradingForm />
      <Card>
        <CardHeader>Trading Product List</CardHeader>
        <TradingProductsTable data={tradingProducts} pageCount={1} />
      </Card>
    </>
  );
}
