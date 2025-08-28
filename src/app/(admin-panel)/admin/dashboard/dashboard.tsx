"use client";

import ReportPage from "@/components/report-page/report-page";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useBranch } from "@/hooks/store/use-branch";
import { usePOSStore } from "@/hooks/store/use-pos-store";
import { Branches, Customers, SalesData, Stocks, User } from "@/types/shared";
import { Label } from "@radix-ui/react-label";
import {
  Boxes,
  ClipboardCheck,
  Download,
  Receipt,
  ScrollText,
  ShoppingBag,
  TrendingUp,
  Users,
  UsersRound,
} from "lucide-react";
import React from "react";
import { useReactToPrint } from "react-to-print";
import { useStore } from "zustand";
import { Menubar, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";
import { StockPayload } from "../../stock-transfer/transfer-products/transfer-layout";
import { useRouter } from "next/navigation";
import { StockSummary } from "../../inventories/stock-list/page";
import { makeBDPrice } from "@/utils/helpers";

interface SalesDashboardProps {
  salesData: SalesData[];
  branches: Branches[];
  customers: Customers[];
  stocks: StockPayload[];
  users: User[];
  stockSummary: StockSummary;
}

const menuList = [
  {
    title: "Today",
    type: "today",
  },
  {
    title: "Week",
    type: "week",
  },
  {
    title: "Month",
    type: "month",
  },
  {
    title: "Lifetime",
    type: "lifetime",
  },
];

export default function AdminDashboard({
  salesData,
  branches,
  customers,
  stocks,
  users,
  stockSummary,
}: SalesDashboardProps) {
  // const branch = useStore(useBranch, (state) => state.branch);
  const {
    totalCOGS,
    totalOrders,
    totalSales,
    branchWiseTotals,
    totalStockValue,
    calculateBranchWiseTotals,
    calculateSalesTotals,
  } = usePOSStore();
  const printerRef = React.useRef(null);
  const [show, setShow] = React.useState<string>("Lifetime");
  const [activeFilter, setActiveFilter] = React.useState<string>("lifetime");
  const router = useRouter();

  const handlePrinter = useReactToPrint({
    content: () => printerRef.current,
  });

  React.useEffect(() => {
    calculateSalesTotals(salesData);
  }, [salesData, calculateSalesTotals]);

  React.useEffect(() => {
    calculateBranchWiseTotals(salesData, branches);
  }, [salesData, branches, calculateBranchWiseTotals]);

  const calculateTotalDueAmount = (orders: SalesData[]) => {
    return orders.reduce((total, order) => total + (order.due_amount || 0), 0);
  };

  const calculateTotalPaidAmount = (orders: SalesData[]) => {
    return orders.reduce((total, order) => total + (order.paid_amount || 0), 0);
  };

  // const handleFilter = (value: string) => {
  //   // e.preventDefault();
  //   console.log(value, "handle click value+++++++++++++++++");

  //   // const value = e.currentTarget.value;
  //   const found = menuList.find((item) => item.type === value);
  //   console.log(found, "found 111111111111111");

  //   setShow(found?.title ?? "Lifetime");
  //   setActiveFilter(value);

  //   console.log({ show, activeFilter }, "filters 2222222222222222222");

  //   let fromDate: Date | undefined;
  //   let toDate: Date = new Date();

  //   switch (value) {
  //     case "today":
  //       fromDate = new Date();
  //       fromDate.setHours(0, 0, 0, 0);
  //       break;
  //     case "week":
  //       fromDate = new Date();
  //       // fromDate.setDate(fromDate.getDate() - 7);
  //       const dayOfWeek = fromDate.getDay(); // Get current day (0 = Sunday, 6 = Saturday)
  //       const diff =
  //         fromDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
  //       fromDate.setDate(diff);
  //       fromDate.setHours(0, 0, 0, 0);
  //       break;
  //     case "month":
  //       fromDate = new Date();
  //       // fromDate.setMonth(fromDate.getMonth() - 1);
  //       fromDate.setDate(1); // Set to the first day of the month
  //       fromDate.setHours(0, 0, 0, 0);
  //       break;
  //     case "lifetime":
  //       fromDate = undefined;
  //       // toDate = undefined;
  //       break;
  //   }

  //   console.log({ fromDate, toDate }, "dates 333333333333333333333");

  //   const query = new URLSearchParams();

  //   console.log(query, "query 4444444444444");

  //   // Set search params
  //   if (value !== "lifetime") {
  //     query.set("show", value);
  //     query.set("fromDate", fromDate ? fromDate.toISOString() : "");
  //     query.set("toDate", toDate ? toDate.toISOString() : "");
  //     console.log(query, "query 5555555555");
  //   }

  //   if (value === "lifetime") {
  //     router.push("/dashboard");
  //     console.log("66666666666666");
  //   } else {
  //     router.push(`?${query.toString()}`);
  //     console.log("777777777");
  //   }
  // };

  // console.log(branches, "salesdata from dashboard");
  return (
    <div>
      <div className="flex gap-2 justify-between items-center mx-4 my-1">
        {/* <Menubar className="h-8">
          {menuList.map((menu, index) => (
            <MenubarMenu key={index}>
              <MenubarTrigger
                onClick={() => {
                  // handleFilter(menu.type);
                  // console.log(menu.type, "from click------------");
                }}
                value={menu.type}
                className={`${
                  activeFilter === menu.type ? "bg-black text-white" : ""
                }`}
              >
                {menu.title}
              </MenubarTrigger>
            </MenubarMenu>
          ))}
        </Menubar> */}

        <Button onClick={handlePrinter} className="text-xs h-8">
          <Download size={12} className="mr-2" /> Export
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4 m-4 mt-1">
        <Card className="bg-gradient-to-tr from-[#654EDA] via-[#7B61FF] to-[#654EDA] flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-white rounded-sm h-8 w-8 flex justify-center items-center">
              <ScrollText size={20} />
            </div>
            <CardHeader className="">
              <CardDescription className="text-white">
                Total Sales
              </CardDescription>
              <CardTitle className="text-white">
                {makeBDPrice(totalSales)}
              </CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="text-white">{show}</CardHeader>
        </Card>

        <Card className="flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-[#FFF3DBEE] rounded-sm h-8 w-8 flex justify-center items-center">
              <ClipboardCheck size={20} color="#FFAA00" />
            </div>
            <CardHeader className="">
              <CardDescription className="">Total COGS</CardDescription>
              <CardTitle className="">{makeBDPrice(totalCOGS)}</CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="">{show}</CardHeader>
        </Card>

        <Card className="flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-[#FFF3DBEE] rounded-sm h-8 w-8 flex justify-center items-center">
              <TrendingUp size={20} color="#FFAA00" />
            </div>
            <CardHeader className="">
              <CardDescription className="">Profit</CardDescription>
              <CardTitle className="">
                {makeBDPrice(totalSales - totalCOGS)}
              </CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="">{show}</CardHeader>
        </Card>

        <Card className="flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-rose-200 rounded-sm h-8 w-8 flex justify-center items-center">
              <Receipt size={20} className="text-rose-500" />
            </div>
            <CardHeader className="">
              <CardDescription className="">Total Due Amount</CardDescription>
              <CardTitle className="">
                {makeBDPrice(calculateTotalDueAmount(salesData))}
              </CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="">{show}</CardHeader>
        </Card>

        <Card className="flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-green-200 rounded-sm h-8 w-8 flex justify-center items-center">
              <Receipt size={20} className="text-green-500" />
            </div>
            <CardHeader className="">
              <CardDescription className="">Total Paid Amount</CardDescription>
              <CardTitle className="">
                {makeBDPrice(calculateTotalPaidAmount(salesData))}
              </CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="">{show}</CardHeader>
        </Card>

        <Card className="flex items-center justify-start pl-6">
          <div className="bg-[#FFDCF7] rounded-sm h-8 w-8 flex justify-center items-center">
            <Boxes size={20} color="#FF1BCD" />
          </div>
          <CardHeader>
            <CardDescription>Stock Value</CardDescription>
            <CardTitle>
              {makeBDPrice(String(stockSummary.totalStockValue))}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="flex items-end justify-between">
          <div className="flex items-center justify-start pl-6 ">
            <div className="bg-[#DDFFE2] rounded-sm h-8 w-8 flex justify-center items-center">
              <ShoppingBag size={20} color="#29CC6A" />
            </div>
            <CardHeader className="">
              <CardDescription className="">Total Orders</CardDescription>
              <CardTitle className="">{totalOrders}</CardTitle>
            </CardHeader>
          </div>
          <CardHeader className="">{show}</CardHeader>
        </Card>

        <Card className="flex items-center justify-start pl-6">
          <div className="bg-blue-200 rounded-sm h-8 w-8 flex justify-center items-center">
            <Users size={20} color="blue" />
          </div>
          <CardHeader>
            <CardDescription>Total Customer</CardDescription>
            <CardTitle>{customers.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="flex items-center justify-start pl-6">
          <div className="bg-[#EDEAFF] rounded-sm h-8 w-8 flex justify-center items-center">
            <UsersRound size={20} color="#7B61FF" />
          </div>
          <CardHeader>
            <CardDescription>Total Staff</CardDescription>
            <CardTitle>{users.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4 m-4 mt-1">
        <Card>
          <CardHeader>
            <CardTitle>Sales Report</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {branches.map((branch) => (
              <Card key={branch.id} className="bg-black">
                <CardHeader>
                  <CardDescription className="text-white flex justify-between items-end">
                    <div>
                      <h1>{branch.name}</h1>
                      <Label className="text-lg">
                        {makeBDPrice(
                          branchWiseTotals[Number(branch.id)]?.totalSales || 0
                        )}
                      </Label>
                    </div>
                    <div className="text-white">{show}</div>
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>COGS Report</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {branches.map((branch) => (
              <Card key={branch.id} className="bg-black">
                <CardHeader>
                  <CardDescription className="text-white flex justify-between items-end">
                    <div>
                      <h1>{branch.name}</h1>
                      <Label className="text-lg">
                        {makeBDPrice(
                          branchWiseTotals[Number(branch.id)]?.totalCOGS || 0
                        )}
                      </Label>
                    </div>
                    <div className="text-white">{show}</div>
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders Report</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {branches.map((branch) => (
              <Card key={branch.id} className="bg-black">
                <CardHeader className="">
                  <CardDescription className="text-white flex justify-between items-end">
                    <div>
                      <h1>{branch.name}</h1>
                      <Label className="text-lg">
                        {branchWiseTotals[Number(branch.id)]?.totalOrders || 0}
                      </Label>
                    </div>
                    <p className="text-white">{show}</p>
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="hidden">
        <ReportPage
          ref={printerRef}
          salesData={salesData}
          customers={customers}
          users={users}
          totalCOGS={totalCOGS}
          totalOrders={totalOrders}
          totalSales={totalSales}
          totalStockValue={Number(stockSummary.totalStockValue)}
          branches={branches}
          branchWiseTotals={branchWiseTotals}
          // show={show}
        />
      </div>
    </div>
  );
}
