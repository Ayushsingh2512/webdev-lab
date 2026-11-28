import type { Metadata } from "next";
import { AuthRbacClient } from "./components/AuthRbacClient";

export const metadata: Metadata = {
  title: "Auth & RBAC — Express + JWT + Mongoose",
  description:
    "User registration, login, and role-based access control powered by Express.js, bcryptjs, jsonwebtoken, and Mongoose.",
};

export default function Exp6Page() {
  return <AuthRbacClient />;
}
