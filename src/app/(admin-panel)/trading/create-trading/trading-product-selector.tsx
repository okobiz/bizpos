"use client";

import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ControlledCombobox,
} from "@/components/ui/controlled-combo-box";
import { TradingItems, TradingProducts } from "@/types/shared";
import { CheckIcon } from "lucide-react";
import React from "react";

interface Props {
  products: TradingProducts[];
  selectedProduct: string | null;
  setSelectProduct: (value: string | null) => void;
}

export const TradingProductSelector: React.FC<Props> = ({
  products,
  selectedProduct,
  setSelectProduct,
}) => {
  return (
    <ControlledCombobox
      value={null}
      // value={selectedProduct}
      onValueChange={setSelectProduct}
      filterItems={(inputValue, items) =>
        items.filter(({ value }) => {
          const product = products.find(
            (product) => product.id.toString() === value
          );
          return (
            !inputValue ||
            (product &&
              (String(product.name)
                .toLowerCase()
                .includes(inputValue.toLowerCase()) ||
                String(product.model)
                  .toLowerCase()
                  .includes(inputValue.toLowerCase())))
          );
        })
      }
    >
      <ComboboxInput placeholder="Enter Product ID/Model/Name..." />
      <ComboboxContent>
        {products.map(({ id, name, model }) => (
          <ComboboxItem
            key={id}
            value={id.toString()}
            label={name || ""}
            className="ps-8"
          >
            <span className="text-sm text-foreground">{name}</span>
            <span className="text-xs text-muted-foreground">
              ID: {id}, Model: {model}
            </span>
            {selectedProduct === id.toString() && (
              <span className="absolute start-2 top-0 flex h-full items-center justify-center">
                <CheckIcon className="size-4" />
              </span>
            )}
          </ComboboxItem>
        ))}
        <ComboboxEmpty>No results.</ComboboxEmpty>
      </ComboboxContent>
    </ControlledCombobox>
  );
};
