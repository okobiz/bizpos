"use client";

import React from "react";
import { ProductWithStockPayload } from "./page";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Edit, MoreHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { fileUrlGenerator } from "@/utils/helpers";
import Barcode from "react-barcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { updateStockAction } from "./action";
import { useToast } from "@/components/ui/use-toast";
import { useSession } from "next-auth/react";
import { Label } from "@/components/ui/label";

interface Prop {
  product: ProductWithStockPayload;
}

export const StockDetails: React.FC<Prop> = ({ product }) => {
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [selectedQty, setSelectedQty] = React.useState(product.quantity);
  const [selectedCost, setSelectedCost] = React.useState(product.cost);
  const [selectedBarcode, setSelectedBarcode] = React.useState("");
  const { toast } = useToast();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  if (userRole !== "ADMIN") {
    return null; // Hide the sheet for non-admins
  }

  // console.log(product);

  const handleEditStock = (product: ProductWithStockPayload) => {
    setModalOpen(true);
    setSelectedBarcode(product.barcode);
    // console.log(product);
  };

  const updateStock = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await updateStockAction(
        selectedBarcode,
        selectedQty,
        selectedCost
      );
      if (response.success) {
        toast({
          title: "Success",
          description: response.message,
          variant: "default",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setSelectedBarcode("");
      window.location.reload();
    }
  };

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent
          className="sm:max-w-[750px] bg-slate-100 overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>Stock Details</SheetTitle>
          </SheetHeader>

          <Card className="mb-6 p-4 rounded-lg bg-white">
            <div>
              <span className="font-semibold">Branch: </span>
              <span>{product.branchName}</span>
            </div>
          </Card>

          <Card className="mb-6 p-4 rounded-lg bg-white flex flex-col lg:flex-row gap-2 w-full">
            <div className="lg:w-1/2">
              {product.url && (
                <Image
                  src={fileUrlGenerator(product.url)}
                  alt={product.name}
                  width={200}
                  height={200}
                  className="w-full aspect-square rounded-lg"
                />
              )}
            </div>
            <div className="lg:w-1/2">
              <ul className="my-4">
                {/* <li>
                  <span className="text-gray-600">Barcode: </span>
                  <Barcode
                    value={product.barcode}
                    width={2}
                    height={45}
                    fontSize={16}
                    fontOptions="bold"
                  />
                  <span className="font-semibold">{product.barcode}</span>
                </li> */}
                <li>
                  <span className="text-gray-600">Product Name: </span>
                  <span className="font-semibold">{product.name}</span>
                </li>
                <li>
                  <span className="text-gray-600">Model: </span>
                  <span className="font-semibold">{product.sku}</span>
                </li>
                <li>
                  <span className="text-gray-600">Brand: </span>
                  <span className="font-semibold">{product.brandName}</span>
                </li>
                <li>
                  <span className="text-gray-600">LC Number: </span>
                  <span className="font-semibold">{product.lc_number}</span>
                </li>
                <li>
                  <span className="text-gray-600">Category: </span>
                  <span className="font-semibold">{product.categoryName}</span>
                </li>
                <li>
                  <span className="text-gray-600">Level: </span>
                  <span className="font-semibold">{product.sizeName}</span>
                </li>
                <li>
                  <span className="text-gray-600">Model: </span>
                  <span className="font-semibold">{product.sku}</span>
                </li>
                <li>
                  <span className="text-gray-600">Stock Value: </span>
                  <span className="font-semibold">{product.cost}</span>
                </li>
                <li>
                  <span className="text-gray-600">Sell Value: </span>
                  <span className="font-semibold">{product.selling_price}</span>
                </li>
                <li className="flex justify-start items-center gap-3">
                  <div>
                    <span className="text-gray-600">Qty: </span>
                    <span className="font-semibold">{product.quantity}</span>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => handleEditStock(product)}
                  >
                    <Edit size={14} />
                  </Button>
                </li>
              </ul>
            </div>
          </Card>
        </SheetContent>
      </Sheet>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock Values</DialogTitle>
          </DialogHeader>
          <form onSubmit={updateStock} className="flex flex-col gap-2">
            <Label>Enter Cost Per Item</Label>
            <Input
              className=""
              type="number"
              placeholder="Enter Cost Per Item"
              min={0}
              value={selectedCost}
              required
              onChange={(e) => setSelectedCost(parseInt(e.target.value))}
            />
            <Label>Enter Stock Quantity</Label>
            <Input
              className=""
              type="number"
              placeholder="Enter Stock Quantity"
              min={0}
              value={selectedQty}
              required
              onChange={(e) => setSelectedQty(parseInt(e.target.value))}
            />
            <Button className="flex-1" type="submit" loading={loading}>
              Submit
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
