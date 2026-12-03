import type { Metadata } from "next";
import { TaskManagerClient } from "./components/TaskManagerClient";
import { ProtectedLab } from "@/app/_components/ProtectedLab";

export const metadata: Metadata = {
  title: "Task Manager — Express + MongoDB CRUD",
  description:
    "Full-stack CRUD task manager powered by Express.js, Mongoose, and Next.js.",
};

export default function Exp5Page() {
  if (process.env.NEXT_PUBLIC_LAB_AUTH_REQUIRED === "1") return <ProtectedLab practical={5} />;
  return <TaskManagerClient />;
}
