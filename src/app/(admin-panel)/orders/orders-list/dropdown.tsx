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
import { orderDueAdjust, returnOrder } from "./action";
import { useToast } from "@/components/ui/use-toast";
import { Orders, Settings } from "@/types/shared";
import { useBranch } from "@/hooks/store/use-branch";
import { useRouter } from "next/navigation";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getOrderByIdWithItems } from "@/services/order";
import { OrderWithItem } from "../../pos/item-selector";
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

export type TotalsOfOrder = {
  stockValue: number;
  sellValue: number;
  quantity: number;
};

interface Prop {
  order: Orders;
}

export const OrdersDropdown: React.FC<Prop> = ({ order }) => {
  const printerRef = React.useRef(null);
  const slipPrinterRef = React.useRef(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [returnLoading, setReturnLoading] = React.useState(false);
  const [dueLoading, setDueLoading] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogDueAdjustmentOpen, setDialogDueAdjustmentOpen] =
    React.useState(false);
  const [orderData, setOrderData] = React.useState<OrderWithItem[] | null>([]);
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
    getOrderByIdWithItems({
      where: { "orders.order_id": order.order_id },
    }).then((data) => {
      setOrderData(data);
    });
  }, [order]);

  // console.log(order, "order from order dropdown");
  console.log(orderData, "orderData from order dropdown");

  const handlePrinter = useReactToPrint({
    content: () => printerRef.current,
  });

  const handleSlipPrinter = useReactToPrint({
    content: () => slipPrinterRef.current,
  });

  const onSubmit = async (values: any) => {
    const formData = makeFormData(values);

    try {
      setReturnLoading(true);
      await returnOrder(formData, order, branch);
      setReturnLoading(false);

      form.reset();

      setDialogOpen(false);

      toast({
        title: "Return success!",
        description: "Order returned successfully",
        variant: "default",
      });

      router.refresh();
    } catch (error: any) {
      // console.error(error);
      toast({
        title: "Failed to return order!",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const onDueAdjustmentSubmit = async (values: any) => {
    const formData = makeFormData(values);

    try {
      setDueLoading(true);
      const result = await orderDueAdjust(formData, order, branch);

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

  const totals: TotalsOfOrder[] | undefined = orderData?.map((orderItem) => {
    return orderItem.items.reduce(
      (acc: any, item) => {
        acc.stockValue += Number(item.cost || 0);
        acc.sellValue += Number(item.sellingPrice || 0);
        acc.quantity += Number(item.quantity || 0);
        return acc;
      },
      { stockValue: 0, sellValue: 0, quantity: 0 }
    );
  });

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
            <Eye size={16} /> <span className="ml-2">View Order</span>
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
          <DropdownMenuItem
            onClick={() => setDialogOpen(true)}
            className="cursor-pointer"
          >
            <CornerDownLeft size={16} className="text-red-600" />{" "}
            <span className="ml-2 text-red-600">Sales Return</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Order Details Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          className="sm:max-w-[750px] bg-slate-100 overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetHeader className="mb-6">
            <SheetTitle>Order Details</SheetTitle>
            <Card className="w-full p-4 bg-white rounded-lg">
              <Label className="font-semibold">Customer Info</Label>
              <div className="flex justify-between items-start ">
                <div className="w-2/3">
                  <p className="flex justify-start items-center gap-2">
                    <FaUser size={13} className="text-slate-400" />
                    {order.customer}
                  </p>
                  <p className="flex justify-start items-center gap-2">
                    <FaPhone size={13} className="text-slate-400" />
                    {order.phone}
                  </p>
                  <div className="flex justify-start items-start gap-2">
                    <FaLocationDot size={13} className="text-slate-400 mt-1" />
                    {/* {order.address} */}
                    <div
                      dangerouslySetInnerHTML={{
                        __html: String(order.address),
                      }}
                    />
                  </div>
                </div>
                <div className="w-1/3">
                  {orderData?.map((item, index) => (
                    <span key={index} className="flex justify-end">
                      Order ID: #{item.orderId}
                    </span>
                  ))}
                  <p className="flex justify-end items-center gap-2">
                    {order.date
                      ? formatDate(new Date(order.date), "dd/MM/yyyy")
                      : "Invalid Date"}
                    <Calendar size={16} className="text-slate-400" />
                  </p>
                </div>
              </div>
            </Card>
          </SheetHeader>
          {orderData?.map((orderItem) =>
            orderItem.items.map((item, index) => (
              <Card
                key={index}
                className="bg-white rounded-lg p-4 mb-1 w-full grid grid-cols-5"
              >
                <div className="col-span-3 flex justify-start items-start gap-2">
                  <div className="w-1/3">
                    {item?.productImageUrl !== undefined &&
                      item?.productImageUrl !== null && (
                        <Image
                          src={fileUrlGenerator(item.productImageUrl)}
                          alt={String(item.productName)}
                          width={80}
                          height={80}
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                      )}
                  </div>
                  <div className="w-2/3">
                    <p>{item.productName}</p>
                    <p>
                      <span className="text-gray-500">Barcode:</span>{" "}
                      {item.barcode}
                    </p>
                    <p>
                      <span className="text-gray-500">Level:</span>{" "}
                      {item.sizeName}
                    </p>
                    {/* <p>
                      <span className="text-gray-500">Color:</span>
                      {item.colorName}
                    </p> */}
                  </div>
                </div>

                <div className="col-span-1 flex flex-col justify-start items-end">
                  <p>{makeBDPrice(String(item.sellingPrice))}</p>
                  <p>
                    <span className="text-gray-500">Qty:</span> {item.quantity}
                  </p>
                </div>

                <div className="col-span-1 flex justify-end items-start">
                  {makeBDPrice(Number(item.sellingPrice) * item.quantity)}
                </div>
              </Card>
            ))
          )}
          {totals?.map((total, index) => (
            <Card key={index} className="bg-white rounded-lg mt-6 p-4 w-full">
              <Label className="font-semibold">Payment Summary</Label>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Subtotal</span>{" "}
                {order.sub_total === null
                  ? 0
                  : makeBDPrice(String(order.sub_total))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Delivery Charge</span>{" "}
                {order.delivery_charge === null
                  ? 0
                  : makeBDPrice(String(order.delivery_charge))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Discount</span>{" "}
                {order.discount === null
                  ? 0
                  : makeBDPrice(String(order.discount))}
              </p>
              {/* <p className="flex justify-between items-center">
                <span className="text-gray-500">VAT</span>{" "}
                {order.vat === null ? 0 : order.vat}
              </p> */}
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Advance Amount</span>{" "}
                {order.paid_amount === null
                  ? 0
                  : makeBDPrice(String(order.paid_amount))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">Due Amount</span>{" "}
                {order.due_amount === null
                  ? 0
                  : makeBDPrice(String(order.due_amount))}
              </p>
              <p className="flex justify-between items-center">
                <span className="text-gray-500">
                  Total ({total.quantity} items)
                </span>
                {makeBDPrice(order.total)}
              </p>
            </Card>
          ))}
        </SheetContent>
      </Sheet>

      {/* Return Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reason for return?</DialogTitle>
            <DialogDescription>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="flex flex-col gap-3"
                >
                  <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="Describe reason to return..."
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    variant="default"
                    loading={returnLoading}
                  >
                    Return
                  </Button>
                </form>
              </Form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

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
                  {makeBDPrice(String(order.due_amount))}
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
                            max={Number(order.due_amount)}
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
        {orderData && (
          <PrintBill
            ref={printerRef}
            orderData={orderData}
            order={order}
            existingBranch={branch}
            totals={totals}
          />
        )}
      </div>

      {/* Print Delivery Challan */}
      <div className="hidden">
        {orderData && settingsData && (
          <PrintChallan
            ref={slipPrinterRef}
            orderData={orderData}
            order={order}
            existingBranch={branch}
            totals={totals}
          />
        )}
      </div>
    </div>
  );
};
