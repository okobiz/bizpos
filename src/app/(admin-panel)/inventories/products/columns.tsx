"use client";

import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";

import { ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ProductDetailSheet } from "./details";
import { fileUrlGenerator } from "@/utils/helpers";
import defaultImage from "@/assets/default_image-icon-600nw.webp";
import { useSession } from "next-auth/react";

export type ProductList = {
  id: number;
  name: string;
  sku: string;
  selling_price: number;
  description: string;
  image_id: number;
  category_id: number;
  brand_id: number;
  categoryName: string;
  brandName: string;
  imageUrl: string;
  quantity?: number;
  lc_number?: string;
};

export const columns: ColumnDef<ProductList>[] = [
  // {
  //   header: ({ column }) => {
  //     return (
  //       <Button
  //         variant="ghost"
  //         onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  //       >
  //         ID
  //         <ArrowUpDown className="ml-2 h-4 w-4" />
  //       </Button>
  //     );
  //   },
  //   accessorKey: "id",
  //   cell: ({ row }: { row: any }) => makeProductCode(row.getValue("id")),
  // },
  {
    header: "SL",
    accessorFn: (_, index) => `${index + 1}`,
    cell: ({ row }) => row.index + 1,
  },
  {
    header: "Image",
    cell: ({ row }) => {
      console.log(
        fileUrlGenerator(row.original.imageUrl),
        "image url from product table........."
      );
      return (
        <div>
          {row.original.imageUrl ? (
            <Image
              src={fileUrlGenerator(row.original.imageUrl)}
              // src={row.original.imageUrl}
              alt={fileUrlGenerator(row.original.imageUrl) || "image"}
              height={48}
              width={48}
              className="w-20 object-cover rounded-md"
            />
          ) : (
            <img
              src="/images/default-image.jpg"
              alt="default image"
              className="w-20 object-cover rounded-md"
            />
          )}
        </div>
      );
    },
  },
  {
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    accessorKey: "name",
  },
  {
    header: "LC Number",
    accessorKey: "lc_number",
  },
  {
    header: "Brand",
    accessorKey: "brandName",
  },
  {
    header: "Model",
    accessorKey: "sku",
  },
  {
    header: "Category",
    id: "category_id",
    accessorKey: "categoryName",
  },
  {
    header: "Selling Price",
    accessorKey: "selling_price",
    // cell: ({ row }) => {
    //   const formatted = row.getValue("selling_price");
    //   return <div className="font-medium">{String(formatted)}</div>;
    // },
  },
  {
    header: "Action",
    cell: ({ row }) => {
      const { data: session } = useSession();
      const userRole = session?.user?.role;
      const product = row.original;

      return userRole === "ADMIN" ? (
        <ProductDetailSheet product={product} />
      ) : null;
    },
  },
];
