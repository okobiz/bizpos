"use client";

import React, { useState, useEffect } from "react";
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ControlledCombobox,
} from "@/components/ui/controlled-combo-box";
import { OrderWithItem } from "@/app/(admin-panel)/pos/item-selector";
import { Orders } from "@/types/shared";

interface OrderSelectorProps {
  setSelectedOrder: (value: string | null) => void;
  orders?: OrderWithItem[] | null;
}

export const OrderSelector: React.FC<OrderSelectorProps> = ({
  orders,
  setSelectedOrder,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");

  return (
    <ControlledCombobox
      value={null}
      onValueChange={setSelectedOrder}
      filterItems={
        (inputValue, items) =>
          items.filter(({ value }) => {
            const order = orders?.find(
              (order) => String(order.orderId) === value
            );
            return (
              !inputValue ||
              (order &&
                (order.orderId
                  .toLowerCase()
                  .includes(inputValue.toLowerCase()) ||
                  order.phone.includes(inputValue.toLowerCase())))
              // (customerOrders && customerOrders.phone)?.includes(inputValue)
            );
          })

        // items.filter(({ value }) => {
        //   return orders?.filter(
        //     (order) =>
        //       order.orderId.toLowerCase().includes(inputValue.toLowerCase()) ||
        //       (order.phone && order.phone.includes(inputValue))
        //   );
        // })
      }
    >
      <ComboboxInput placeholder="Enter Order ID / Phone" />
      <ComboboxContent>
        {orders?.map((order) => (
          <ComboboxItem
            key={order.ordersId}
            value={order.orderId}
            label={`${order.orderId}-${order.phone}`}
            className="ps-8"
          >
            <span className="text-sm text-foreground flex flex-col gap-2">
              <b>Order ID: {order.orderId}</b>
              <span>Phone: {order.phone}</span>
            </span>
            <span className="text-xs text-muted-foreground">
              {/* Phone: {order.customer?.phone}, Total Items:{" "} */}
              {/* {order.orderItems.length} */}
            </span>
          </ComboboxItem>
        ))}
        <ComboboxEmpty>No results found.</ComboboxEmpty>
      </ComboboxContent>
    </ControlledCombobox>
  );
};
