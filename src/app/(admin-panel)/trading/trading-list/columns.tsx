"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Tradings } from "@/types/shared";
import { formatDate } from "date-fns";
import copy from "copy-to-clipboard";
import { Button } from "@/components/ui/button";
import { Clipboard, ClipboardCheck } from "lucide-react";
import { FaLocationDot, FaPhone, FaUser } from "react-icons/fa6";
import { Badge } from "@/components/ui/badge";
import React from "react";
import { makeBDPrice } from "@/utils/helpers";
import { TradingsDropdown } from "./dropdown";

export const columns: ColumnDef<Tradings>[] = [
  {
    header: "SL",
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "Date",
    accessorKey: "date",
    cell: ({ row }) => formatDate(String(row.original.date), "dd/MM/yyyy"),
  },
  {
    header: "Trading ID",
    accessorKey: "order_id",
  },
  {
    header: "Customer Info",
    accessorFn: (row) => `
    ${row.customer} \n ${row?.address?.replace(/<[^>]+>/g, "")} \n ${
      row.phone
    }`,
    cell: ({ row }) => {
      const [copying, setCopying] = React.useState<boolean>(false);

      const handleCopy = () => {
        copy(String(row.original.address));
        setCopying(true);
        setTimeout(() => {
          setCopying(false);
        }, 2000);
      };
      return (
        <div className="flex justify-between items-center gap-1">
          <div>
            <p className="flex justify-start items-center gap-1">
              <FaUser size={10} className="text-slate-600" />
              {row.original.customer}
            </p>
            <p className="flex justify-start items-center gap-1">
              <FaPhone size={10} className="text-slate-600" />
              {row.original.phone}
            </p>
            <div className="flex justify-start items-start gap-1">
              <FaLocationDot size={12} className="text-slate-600 mt-1" />
              {/* {row.original.address} */}
              <div
                dangerouslySetInnerHTML={{
                  __html: String(row.original.address),
                }}
              />
            </div>
          </div>

          <Button variant="outline" className="" onClick={handleCopy}>
            {copying ? <ClipboardCheck size={16} /> : <Clipboard size={16} />}
          </Button>
        </div>
      );
    },
  },
  {
    header: "Total",
    accessorKey: "total",
    cell: ({ row }) => <div>{makeBDPrice(String(row.original.total))}</div>,
  },
  {
    header: "Paid Amount",
    accessorKey: "paid_amount",
    cell: ({ row }) => (
      <div>{makeBDPrice(String(row.original.paid_amount || 0))}</div>
    ),
  },
  {
    header: "Due Amount",
    accessorKey: "due_amount",
    cell: ({ row }) => (
      <div>{makeBDPrice(String(row.original.due_amount || 0))}</div>
    ),
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: ({ row }) => {
      return row.original.status === "COMPLETED" ? (
        <Badge className="bg-[#65CA00]">Completed</Badge>
      ) : (
        <Badge className="bg-[#00AAFF]">Exchanged</Badge>
      );
    },
  },
  {
    header: "Action",
    cell: ({ row }) => {
      return <TradingsDropdown trading={row.original} />;
    },
  },
];
