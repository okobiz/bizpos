import React from "react";
import { TradingsTable } from "./table";
import { getTradings } from "@/services/trading";
import { ContentLayout } from "@/components/admin-panel/content-layout";
import db from "@/db/database";
import { Navbar } from "@/components/admin-panel/navbar";

export const revalidate = 0;

export type TradingFilter = {
  search?: string;
  status?: string;
  fromDate?: Date;
  toDate?: Date;
};

interface Props {
  searchParams: {
    [key: string]: string | string[] | undefined;
  };
}

export default async function TradingPage({ searchParams }: Props) {
  const branchId = searchParams.branch_id
    ? parseInt(searchParams.branch_id as string)
    : null;

  // if (!branchId) {
  //   return <p>No branch selected</p>;
  // }
  const page = searchParams.page ? parseInt(searchParams.page as string) : 1;
  const per_page = searchParams.per_page
    ? parseInt(searchParams.per_page as string)
    : 20;

  const filter: TradingFilter = {
    search: searchParams.search as string,
    status: searchParams.status ? (searchParams.status as string) : "ALL",
    fromDate: searchParams.fromDate
      ? new Date(searchParams.fromDate as string)
      : undefined,
    toDate: searchParams.toDate
      ? new Date(searchParams.toDate as string)
      : undefined,
  };

  const fetchedTradings = await getTradings();

  const [result] = await db("tradings").count("* as total");
  const totals = Number(result.total);
  const pageCount = Math.ceil(totals / per_page);

  return (
    <>
      <Navbar title="Trading List" />
      <TradingsTable
        data={fetchedTradings}
        pageCount={pageCount}
        // currentPage={page}
      />
    </>
  );
}
