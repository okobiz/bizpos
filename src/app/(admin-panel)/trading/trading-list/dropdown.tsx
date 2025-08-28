"use client";

import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  CornerDownLeft,
  Eye,
  Receipt,
  ReceiptText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import {
  fileUrlGenerator,
  makeBDPrice,
  makeFormData,
  makePrice,
} from "@/utils/helpers";
import { useToast } from "@/components/ui/use-toast";
import { Tradings, Settings, TradingWithItem } from "@/types/shared";
import { useBranch } from "@/hooks/store/use-branch";
import { useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getTradingByIdWithItems } from "@/services/trading";
import { useReactToPrint } from "react-to-print";
import PrintInvoice from "@/components/invoice/page";
import { useStore } from "zustand";
import PrintDeliverySlip from "@/components/print-pages/delivery-slip-print";
import { formatDate } from "date-fns";
import { FaLocationDot, FaPhone, FaUser } from "react-icons/fa6";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { getSetting } from "@/services/settings";
import PrintBill from "@/components/print-pages/bill-print";
import PrintChallan from "@/components/print-pages/challan-print";
import { tradingDueAdjust } from "./action";
import PrintTradingBill from "@/components/print-pages/trading-bill-print";
import PrintTradingChallan from "@/components/print-pages/trading-challan-print";

export type TotalsOfTrading = {
  stockValue: number;
  sellValue: number;
  quantity: number;
};

interface Prop {
  trading: Tradings;
}

export const TradingsDropdown: React.FC<Prop> = ({ trading }) => {
  const printerRef = React.useRef(null);
  const slipPrinterRef = React.useRef(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [returnLoading, setReturnLoading] = React.useState(false);
  const [dueLoading, setDueLoading] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogDueAdjustmentOpen, setDialogDueAdjustmentOpen] =
    React.useState(false);
  const [tradingData, setTradingData] = React.useState<
    TradingWithItem[] | null
  >([]);
  const { toast } = useToast();
  const branch = useStore(useBranch, (state) => state.branch);
  const form = useForm();
  const router = useRouter();
  const [settingsData, setSettingsData] = React.useState<Settings>();
  // console.log(settingsData, "from delivery slip===========");

  React.useEffect(() => {
    // getSetting()
    //   .then((data) => setSettingsData(data))
    //   .catch((error) => console.log(error));

    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings"); // Fetch from API
        if (!res.ok) throw new Error("Failed to fetch settings");
        const data = await res.json();
        // console.log(data, "Fetched settings data");
        setSettingsData(data);
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    }

    fetchSettings();
  }, []);

  React.useEffect(() => {
    getTradingByIdWithItems({
      where: { "tradings.order_id": trading.order_id },
    }).then((data) => {
      setTradingData(data);
    });
  }, [trading]);

  // console.log(trading, "trading from trading dropdown");
  console.log(tradingData, "tradingData from trading dropdown");

  const handlePrinter = useReactToPrint({
    content: () => printerRef.current,
  });

  const handleSlipPrinter = useReactToPrint({
    content: () => slipPrinterRef.current,
  });

  const onDueAdjustmentSubmit = async (values: any) => {
    const formData = makeFormData(values);

    try {
      setDueLoading(true);
      const result = await tradingDueAdjust(formData, trading, branch);

      if (result?.success) {
        setDueLoading(false);
        form.reset();

        setDialogDueAdjustmentOpen(false);

        toast({
          title: "Success!",
          description: result.message,
          variant: "default",
        });

        router.refresh();
      }
    } catch (error: any) {
      // console.error(error);
      toast({
        title: "Failed to adjust due!",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const totals: TotalsOfTrading[] | undefined = tradingData?.map(
    (tradingItem) => {
      return tradingItem.items.reduce(
        (acc: any, item) => {
          acc.stockValue += Number(item.purchase_price || 0);
          acc.sellValue += Number(item.selling_price || 0);
          acc.quantity += Number(item.quantity || 0);
          return acc;
        },
        { stockValue: 0, sellValue: 0, quantity: 0 }
      );
    }
  );

  return (
    <div>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onClick={() => setSheetOpen(true)}
            className="cursor-pointer"
          >
            <Eye size={16} /> <span className="ml-2">View Trading</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setDialogDueAdjustmentOpen(true)}
            className="cursor-pointer"
          >
            <Eye size={16} /> <span className="ml-2">Adjust Due</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleSlipPrinter}
            className="cursor-pointer"
          >
            <ReceiptText size={16} />{" "}
            <span className="ml-2">Delivery Challan</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handlePrinter} className="cursor-pointer">
            <Receipt size={16} /> <span className="ml-2">Invoice / Bill</span>
          </DropdownMenuItem>
          {/* <DropdownMenuItem>
            <ArrowLeftRight size={16} />{" "}
            <span className="ml-2">Sales Exchange</span>
          </DropdownMenuItem> */}
          {/* <DropdownMenuItem
            onClick={() => setDialogOpen(true)}
            className="cursor-pointer"
          >
            <CornerDownLeft size={16} className="text-red-600" />{" "}
            <span className="ml-2 text-red-600">Sales Return</span>
          </DropdownMenuItem> */}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Trading Details Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          className="sm:max-w-[750px] bg-slate-100 overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetHeader className="mb-6">
            <SheetTitle>Trading Details</SheetTitle>
            <Card className="w-full p-4 bg-white rounded-lg">
              <Label className="font-semibold">Customer Info</Label>
              <div className="flex justify-between items-start ">
                <div className="w-2/3">
                  <p className="flex justify-start items-center gap-2">
                    <FaUser size={13} className="text-slate-400" />
                    {trading.customer}
                  </p>
                  <p className="flex justify-start items-center gap-2">
                    <FaPhone size={13} className="text-slate-400" />
                    {trading.phone}
                  </p>
                  <div className="flex justify-start items-start gap-2">
                    <FaLocationDot size={13} className="text-slate-400 mt-1" />
                    {/* {trading.address} */}
                    <div
                      dangerouslySetInnerHTML={{
                        __html: String(trading.address),
                      }}
                    />
                  </div>
                </div>
                <div className="w-1/3">
                  {tradingData?.map((item, index) => (
                    <span key={index} className="flex justify-end">
                      Trading ID: #{item.tradingId}
                    </span>
                  ))}
                  <p className="flex justify-end items-center gap-2">
                    {trading.date
                      ? formatDate(new Date(trading.date), "dd/MM/yyyy")
                      : "Invalid Date"}
                    <Calendar size={16} className="text-slate-400" />
                  </p>
                </div>
              </div>
            </Card>
          </SheetHeader>
          {tradingData?.map((tradingItem) =>
            tradingItem.items.map((item, index) => (
              <Card
                key={index}
                className="bg-white rounded-lg p-4 mb-1 w-full grid grid-cols-5"
              >
                <div className="col-span-3 flex justify-start items-start gap-2">
                  <div className="w-full">
                    <p>Item: {item.name}</p>
                    <p>Model: {item.model}</p>
                    <p>Brand: {item.brand}</p>
                    {/* <p>
                      <span className="text-gray-500">Barcode:</span>{" "}
                      {item.barcode}
                    </p> */}
                    {/* <p>
                      <span className="text-gray-500">Level:</span>{" "}
                      {item.sizeName}
                    </p> */}
                    {/* <p>
                      <span className="text-gray-500">Color:</span>
                      {item.colorName}
                    </p> */}
                  </div>
                </div>

                <div className="col-span-1 flex flex-col justify-start items-end">
                  <p>{makeBDPrice(String(item.selling_price || 0))}</p>
                  <p>
                    <span className="text-gray-500">Qty:</span> {item.quantity}
                  </p>
                </div>

                <div className="col-span-1 flex justify-end items-start">
                  {makeBDPrice(
                    Number(item.selling_price || 0) * Number(item.quantity || 0)
                  )}
                </div>
              </Card>
            ))
          )}
          {totals?.map((total, index) => (
            <Card key={index} className="bg-white rounded-lg mt-6 p-4 w-full">
              <Label className="font-semibold">Payment Summary</Label>
              {/* <p className="flex justify-between items-center">
                <span className="text-gray-500">Subtotal</span>{" "}
                {trading.sub_total === null
                  ? 0
                  : makeBDPrice(String(trading.sub_total))}
              </p> */}
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Delivery Charge</span>{" "}
                {trading.delivery_charge === null
                  ? 0
                  : makeBDPrice(String(trading.delivery_charge || 0))}
              </p>
              {/* <p className="flex justify-between items-center">
                <span className="text-gray-500">Discount</span>{" "}
                {trading.discount === null
                  ? 0
                  : makeBDPrice(String(trading.discount))}
              </p> */}
              {/* <p className="flex justify-between items-center">
                <span className="text-gray-500">VAT</span>{" "}
                {trading.vat === null ? 0 : trading.vat}
              </p> */}
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Advance Amount</span>{" "}
                {trading.paid_amount === null
                  ? 0
                  : makeBDPrice(String(trading.paid_amount))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Due Amount</span>{" "}
                {trading.due_amount === null
                  ? 0
                  : makeBDPrice(String(trading.due_amount))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">
                  Total ({total.quantity} items)
                </span>
                {makeBDPrice(trading.total)}
              </p>
            </Card>
          ))}
        </SheetContent>
      </Sheet>

      {/* Due Adjustment Dialog */}
      <Dialog
        open={dialogDueAdjustmentOpen}
        onOpenChange={setDialogDueAdjustmentOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Due</DialogTitle>
            <DialogDescription>
              <div className="my-4 p-2 bg-cyan-700 text-white text-center rounded-md">
                <h1 className="text-lg font-semibold">Due Amount</h1>
                <p className="text-xl font-bold">
                  {makeBDPrice(String(trading.due_amount))}
                </p>
              </div>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onDueAdjustmentSubmit)}
                  className="flex flex-col gap-3"
                >
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            type="number"
                            max={Number(trading.due_amount)}
                            placeholder="Enter amount (BDT)..."
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button type="submit" variant="default" loading={dueLoading}>
                    Submit
                  </Button>
                </form>
              </Form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Print Invoice */}
      <div className="hidden">
        {tradingData && (
          <PrintTradingBill
            ref={printerRef}
            orderData={tradingData}
            order={trading}
            existingBranch={branch}
            totals={totals}
          />
        )}
      </div>

      {/* Print Delivery Challan */}
      <div className="hidden">
        {tradingData && settingsData && (
          <PrintTradingChallan
            ref={slipPrinterRef}
            orderData={tradingData}
            order={trading}
            existingBranch={branch}
            totals={totals}
          />
        )}
      </div>
    </div>
  );
};
