import type { Metadata } from "next";
import { StudentManagerClient } from "./components/StudentManagerClient";

export const metadata: Metadata = {
  title: "Student Management System — Express + Mongoose",
  description:
    "Student Management System with stats aggregation, search, course filters, and CRUD operations.",
};

export default function Exp8Page() {
  return <StudentManagerClient />;
}
