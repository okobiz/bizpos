"use client";

import { TradingItem, TradingItems } from "@/types/shared";
import { useState } from "react";
import { createTradingProduct } from "./action";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

const TradingForm = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<TradingItem>({
    suppliar: "",
    name: "",
    model: "",
    brand: "",
    quantity: 0,
    purchase_price: 0,
    selling_price: 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "quantity" ||
        name === "purchase_price" ||
        name === "selling_price"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      const result = await createTradingProduct([formData]);
      if (result) {
        toast({
          title: "Success!",
          description: "Trading Product created successfully",
        });
      }
    } catch (error: any) {
      toast({
        title: "Failed to create trading",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setFormData({
        suppliar: "",
        name: "",
        model: "",
        brand: "",
        quantity: 0,
        purchase_price: 0,
        selling_price: 0,
      });
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg">
      <input
        type="text"
        name="suppliar"
        value={formData.suppliar || ""}
        onChange={handleChange}
        placeholder="Supplier"
        className="w-full p-2 border rounded"
      />
      <input
        type="text"
        name="name"
        value={formData.name || ""}
        onChange={handleChange}
        placeholder="Product Name"
        className="w-full p-2 border rounded"
        required
      />
      <input
        type="text"
        name="model"
        value={formData.model || ""}
        onChange={handleChange}
        placeholder="Model"
        className="w-full p-2 border rounded"
      />
      <input
        type="text"
        name="brand"
        value={formData.brand || ""}
        onChange={handleChange}
        placeholder="Brand"
        className="w-full p-2 border rounded"
      />
      <input
        type="number"
        name="quantity"
        value={formData.quantity || ""}
        onChange={handleChange}
        placeholder="Quantity"
        className="w-full p-2 border rounded"
        required
        min={1}
      />
      <input
        type="number"
        name="purchase_price"
        value={formData.purchase_price || ""}
        onChange={handleChange}
        placeholder="Purchase Price"
        className="w-full p-2 border rounded"
        min={0}
      />
      <input
        type="number"
        name="selling_price"
        value={formData.selling_price || ""}
        onChange={handleChange}
        placeholder="Selling Price"
        className="w-full p-2 border rounded"
        required
        min={0}
      />
      <Button loading={loading} type="submit" className="w-full">
        Create Trading Product
      </Button>
    </form>
  );
};

export default TradingForm;
