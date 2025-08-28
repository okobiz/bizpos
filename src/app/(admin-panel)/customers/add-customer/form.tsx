"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { customerFormSchema } from "./form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { humanFileSize, makeFormData } from "@/utils/helpers";
import { createCustomerFormAction } from "./action";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorItem,
  MultiSelectorList,
  MultiSelectorTrigger,
} from "@/components/ui/multi-select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { FileUp, Paperclip, SquarePlus } from "lucide-react";
import {
  FileInput,
  FileUploader,
  FileUploaderContent,
  FileUploaderItem,
} from "@/components/ui/file-uploader";
import { FileSvgDraw } from "@/components/utils/file-draw";
import Image from "next/image";
import { AddCategoryModal } from "@/components/modals/add-category-modal";
import { AddBrandModal } from "@/components/modals/add-brand-modal";
import { AddColorModal } from "@/components/modals/add-color-modal";
import { AddSizeModal } from "@/components/modals/add-size-modal";
import { Brands, Categories, Colors, Sizes } from "@/types/shared";
import { Card } from "@/components/ui/card";
import { getCategories } from "@/services/category";
import { getColors } from "@/services/color";
import { getSizes } from "@/services/size";
import { getBrands } from "@/services/brand";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const defaultValues = {
  customer: "",
  phone: "",
  address: "",
};

export const AddCustomerForm: React.FC = () => {
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof customerFormSchema>>({
    resolver: zodResolver(customerFormSchema),
    defaultValues,
  });

  const onSubmit = async (values: z.infer<typeof customerFormSchema>) => {
    setLoading(true);
    const formData = makeFormData(values);
    try {
      const result = await createCustomerFormAction(formData);
      if (result) {
        toast({
          title: "Customer created successfully",
          description: `Customer has been created successfully`,
          variant: "default",
        });
        form.reset();
      }
    } catch (error: any) {
      // console.error(error);
      toast({
        title: "Failed to create customer",
        description: error.message,
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full flex justify-between items-start"
        >
          <Card className="m-6 p-4 rounded-lg w-full">
            <div className="grid grid-cols-2 gap-2">
              <FormField
                control={form.control}
                name="customer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Customer Name <b className="text-red-500">*</b>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter customer name" {...field} />
                    </FormControl>
                    <FormDescription className="text-red-400 text-xs min-h-4">
                      {form.formState.errors.customer?.message}
                    </FormDescription>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter phone name" {...field} />
                    </FormControl>
                    <FormDescription className="text-red-400 text-xs min-h-4">
                      {form.formState.errors.phone?.message}
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    {/* <Input placeholder="Enter address" {...field} /> */}
                    <ReactQuill {...field} />
                  </FormControl>
                  <FormDescription className="text-red-400 text-xs min-h-4">
                    {form.formState.errors.address?.message}
                  </FormDescription>
                </FormItem>
              )}
            />

            <div className="flex justify-center items-center mt-6">
              <Button type="submit" variant="default" loading={loading}>
                <SquarePlus /> Add Customer
              </Button>
            </div>
          </Card>
        </form>
      </Form>
    </>
  );
};
