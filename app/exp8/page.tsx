import type { Metadata } from "next";
import { StudentManagerClient } from "./components/StudentManagerClient";
import { ProtectedLab } from "@/app/_components/ProtectedLab";

export const metadata: Metadata = {
  title: "Student Management System — Express + Mongoose",
  description:
    "Student Management System with stats aggregation, search, course filters, and CRUD operations.",
};

export default function Exp8Page() {
  if (process.env.NEXT_PUBLIC_LAB_AUTH_REQUIRED === "1") return <ProtectedLab practical={8} />;
  return <StudentManagerClient />;
}
