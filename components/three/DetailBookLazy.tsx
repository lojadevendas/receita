"use client";
import dynamic from "next/dynamic";
export const DetailBookLazy = dynamic(() => import("./DetailBook"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-nata-200" /> });
