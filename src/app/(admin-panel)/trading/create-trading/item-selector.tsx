"use client";

import React, { useEffect, useState } from "react";
import { useBranch } from "@/hooks/store/use-branch";
import { useStore } from "@/hooks/store/use-store";
import {
  getStocks,
  getStocksByProduct,
  getStocksCount,
} from "@/services/stock";
import { StockPayload } from "../../stock-transfer/transfer-products/transfer-layout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { StockSelector } from "../../stock-transfer/transfer-products/stock-selector";
import { makePrice } from "@/utils/helpers";
import {
  ArrowLeftRight,
  LucideArrowRightLeft,
  PlusCircle,
  QrCode,
  Trash2,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { BillDetailsForm } from "./form";
import { usePOSStore } from "@/hooks/store/use-pos-store";
import { OrderSelector } from "@/components/admin-panel/order-selector";
import { getOrdersWithItems } from "@/services/order";
import { OrderItems, TradingItems, TradingProducts } from "@/types/shared";
import TradingForm from "./trading-form";
import { TradingProductSelector } from "./trading-product-selector";
import {
  getTradingProductById,
  getTradingProducts,
} from "@/services/trading-products";

export const TradingItemSelector = () => {
  const branch = useStore(useBranch, (state) => state.branch);
  const { tradingItemList, addTradingItem } = usePOSStore();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [products, setProducts] = useState<TradingProducts[]>([]);

  useEffect(() => {
    getTradingProducts().then((data) => setProducts(data));
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      getTradingProductById(Number(selectedProduct)).then((data) =>
        addTradingItem(data)
      );
    }
  }, [selectedProduct]);

  return (
    <>
      <div className="grid grid-cols-12">
        <div className="col-span-9">
          {/* Left panel */}
          <div className="flex flex-col">
            <Card className="flex justify-between items-end p-4 m-2 rounded-lg">
              <TradingProductSelector
                products={products}
                selectedProduct={selectedProduct}
                setSelectProduct={setSelectedProduct}
              />
            </Card>
          </div>

          {/* Table */}
          <Card className="p-4 m-2 mt-0 rounded-lg">
            <div className=" mt-2 h-[calc(100vh-260px)] overflow-scroll no-scrollbar">
              <Table className="rounded-lg overflow-hidden">
                <TableHeader className="bg-primary">
                  <TableRow>
                    <TableHead className="h-8 text-white">SL</TableHead>
                    <TableHead className="h-8 w-1/12 text-white">
                      Suppliar
                    </TableHead>
                    <TableHead className="h-8 w-3/12 text-white">
                      Product Name
                    </TableHead>
                    <TableHead className="h-8 w-2/12 text-white">
                      Model
                    </TableHead>
                    <TableHead className="h-8 w-2/12 text-white">
                      Brand
                    </TableHead>
                    <TableHead className="h-8 w-1/12 text-white">Qty</TableHead>
                    <TableHead className="h-8 w-1/12 text-white">
                      Purchase Price
                    </TableHead>
                    <TableHead className="h-8 w-1/12 text-white">
                      Selling Price
                    </TableHead>
                    <TableHead className="h-8 w-1/12 text-white">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {tradingItemList.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="py-2">{index + 1}</TableCell>
                      <TableCell className="py-2">{item.suppliar}</TableCell>
                      <TableCell className="py-2 w-60">{item.name}</TableCell>
                      {/* <TableCell className="py-2">{item.colorName}</TableCell> */}
                      <TableCell className="py-2">{item.model}</TableCell>
                      <TableCell className="py-2">{item.brand}</TableCell>
                      <TableCell className="py-2 w-20 flex gap-2 items-center">
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          required
                        />
                      </TableCell>
                      <TableCell className="py-2">
                        {item.purchase_price}
                      </TableCell>
                      <TableCell className="py-2">
                        {item.selling_price}
                      </TableCell>
                      <TableCell className="py-2">
                        {Number(item.selling_price) * Number(item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Right panel */}
        <Card className="col-span-3 p-2 m-2 ml-0 rounded-lg">
          <div className="w-full flex justify-between mb-4">
            <p className="w-1/2 font-semibold">Bill Details</p>
            {/* {orderId && (
              <p className="text-base opacity-80 font-normal">#{orderId}</p>
            )} */}
          </div>
          <BillDetailsForm />
        </Card>
      </div>
    </>
  );
};
