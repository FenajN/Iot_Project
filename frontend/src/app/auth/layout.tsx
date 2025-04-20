import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  console.log("AuthLayout applied");
  return <div>{children}</div>;
}
