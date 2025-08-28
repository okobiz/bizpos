import { ColumnDef } from "@tanstack/react-table";
import { ProductWithStockPayload } from "./page";
import { makeBDPrice, makePrice, makeProductCode } from "@/utils/helpers";
import { StockDetails } from "./details";
import Barcode from "react-barcode";
import { useSession } from "next-auth/react";
// import { StockDetails } from "./details";

const calculateStockValue = (product: ProductWithStockPayload) => {
  return Math.round(product.cost * product.quantity);
};

const calculateSellValue = (product: ProductWithStockPayload) => {
  return Math.round(product.selling_price * product.quantity);
};

export const columns: ColumnDef<ProductWithStockPayload>[] = [
  {
    header: "SL",
    cell: ({ row }) => row.index + 1,
  },
  // {
  //   header: "Barcode",
  //   accessorKey: "barcode",
  //   accessorFn: (row) => makeProductCode(Number(row.barcode)),
  //   cell: ({ row }) => {
  //     return (
  //       <div>
  //         {/* <Barcode value={row.original.barcode} width={3.5} height={49} /> */}
  //         <p>{row.original.barcode}</p>
  //       </div>
  //     );
  //   },
  // },
  {
    header: "Product Name",
    accessorKey: "name",
  },
  {
    header: "Model",
    accessorKey: "sku",
  },
  {
    header: "Brand",
    accessorKey: "brandName",
  },
  {
    header: "LC Number",
    accessorKey: "lc_number",
  },
  {
    header: "Level",
    accessorKey: "sizeName",
  },
  {
    header: "Category",
    accessorKey: "categoryName",
  },
  {
    header: "In Stock",
    accessorKey: "quantity",
  },
  // {
  //   header: "Stock Value",
  //   accessorKey: "cost",
  //   // accessorFn: (row) => calculateStockValue(row),
  //   cell: ({ row }) => makeBDPrice(calculateStockValue(row.original)),
  // },
  {
    header: "Sell Value",
    accessorKey: "selling_price",
    // accessorFn: (row) => calculateSellValue(row),
    cell: ({ row }) => makeBDPrice(calculateSellValue(row.original)),
  },
  {
    header: "Sell Count",
    accessorKey: "sell_count",
  },
  {
    header: "Action",
    cell: ({ row }) => {
      // return <StockDetails product={row.original} />;
      const { data: session } = useSession();
      const userRole = session?.user?.role;

      return userRole === "ADMIN" ? (
        <StockDetails product={row.original} />
      ) : null;
    },
  },
];
