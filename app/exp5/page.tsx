import type { Metadata } from "next";
import { TaskManagerClient } from "./components/TaskManagerClient";

export const metadata: Metadata = {
  title: "Task Manager — Express + MongoDB CRUD",
  description:
    "Full-stack CRUD task manager powered by Express.js, Mongoose, and Next.js.",
};

export default function Exp5Page() {
  return <TaskManagerClient />;
}
