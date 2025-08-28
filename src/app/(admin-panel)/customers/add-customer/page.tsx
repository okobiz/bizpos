import { ContentLayout } from "@/components/admin-panel/content-layout";

import { AddCustomerForm } from "./form";
import { Navbar } from "@/components/admin-panel/navbar";

export default async function AddCustomerPage() {
  return (
    <>
      <Navbar title="Add Customer" />
      <AddCustomerForm />
    </>
  );
}
