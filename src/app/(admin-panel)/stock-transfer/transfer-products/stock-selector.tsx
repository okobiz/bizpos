"use client";

import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ControlledCombobox,
} from "@/components/ui/controlled-combo-box";
import React from "react";
import { StockPayload } from "./transfer-layout";
import { ProductWithStockPayload } from "../../inventories/stock-list/page";

interface Props {
  stocks: StockPayload[];
  setSelectedStock: (value: string | null) => void;
  qtyLimit: number;
}

export const StockSelector: React.FC<Props> = ({
  stocks,
  setSelectedStock,
  qtyLimit,
}) => {
  // console.log(stocks, "from stock selector................");

  return (
    <ControlledCombobox
      value={null}
      onValueChange={setSelectedStock}
      filterItems={(inputValue, items) =>
        items.filter(({ value }) => {
          const stock = stocks.find((stock) => stock.barcode === value);
          return (
            !inputValue ||
            (stock &&
              (stock.name.toLowerCase().includes(inputValue.toLowerCase()) ||
                stock.sku.toLowerCase().includes(inputValue.toLowerCase()) ||
                stock.barcode.includes(inputValue.toLowerCase())))
          );
        })
      }
    >
      <ComboboxInput placeholder="Enter Product Name/Model/Barcode" />
      <ComboboxContent>
        {stocks.map(({ barcode, name, sku, colorName, sizeName }) => (
          <ComboboxItem
            key={sku}
            value={barcode}
            label={`${barcode} - ${name}`}
            className="ps-8"
          >
            <span className="text-sm text-foreground flex gap-2">
              <b>Barcode: {barcode}</b>
              <span>{name}</span>
            </span>
            <span className="text-xs text-muted-foreground">
              Model: {sku}, Variant: {colorName} - {sizeName}
            </span>
          </ComboboxItem>
        ))}
        <ComboboxEmpty>No results.</ComboboxEmpty>
      </ComboboxContent>
    </ControlledCombobox>
  );
};
