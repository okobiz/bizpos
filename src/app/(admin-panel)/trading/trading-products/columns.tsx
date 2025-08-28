"use client";

import { ColumnDef } from "@tanstack/react-table";
import { TradingItems, TradingProducts, Tradings } from "@/types/shared";
import { formatDate } from "date-fns";
import copy from "copy-to-clipboard";
import { Button } from "@/components/ui/button";
import { Clipboard, ClipboardCheck } from "lucide-react";
import { FaLocationDot, FaPhone, FaUser } from "react-icons/fa6";
import { Badge } from "@/components/ui/badge";
import React from "react";
import { makeBDPrice } from "@/utils/helpers";

export const columns: ColumnDef<TradingProducts>[] = [
  {
    header: "SL",
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "Suppliar",
    accessorKey: "suppliar",
  },
  {
    header: "Product Name",
    accessorKey: "name",
  },
  {
    header: "Model",
    accessorKey: "model",
  },
  {
    header: "Brand",
    accessorKey: "brand",
  },
  {
    header: "Quantity",
    accessorKey: "quantity",
  },
  {
    header: "Purchase Price",
    accessorKey: "purchase_price",
  },
  {
    header: "Selling Price",
    accessorKey: "selling_price",
  },
  // {
  //   header: "Action",
  //   cell: ({ row }) => {
  //     return <TradingsDropdown trading={row.original} />;
  //   },
  // },
];
