import { Navbar } from "@/components/admin-panel/navbar";
import { getCustomers, getUniqueCustomers } from "@/services/customer";
import { getSalesData, getTotalSalesSummary } from "@/services/sales";
import { getBranches } from "@/services/branch";
import AdminDashboard from "./dashboard";
import { getUsers } from "@/services/users";
import { getStocks, getTotalStockSummary } from "@/services/stock";
import { OrderFilter } from "../../orders/orders-list/page";

export const revalidate = 0;

interface Props {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

export default async function AdminDashboardPage({ searchParams }: Props) {
  const filter: OrderFilter = {
    fromDate: searchParams.fromDate
      ? new Date(searchParams.fromDate as string)
      : undefined,
    toDate: searchParams.toDate
      ? new Date(searchParams.toDate as string)
      : undefined,
  };
  // console.log(filter, "filter from dashboard page ...........")

  const customers = await getUniqueCustomers({ where: {} });
  const stocks = await getStocks({ where: {} });
  const salesData = await getSalesData(filter);
  const users = await getUsers({ where: {} });
  const branches = await getBranches();
  const stockCounts = await getTotalStockSummary();

  const salesSummary = await getTotalSalesSummary()

  // console.log(salesData, "sales summary from dashboard");

  return (
    <>
      <Navbar title="Dashboard" />
      <AdminDashboard
        salesData={salesData}
        branches={branches}
        customers={customers}
        stocks={stocks}
        users={users}
        stockSummary={stockCounts}
      />
    </>
  );
}
