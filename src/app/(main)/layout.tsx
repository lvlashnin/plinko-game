import React from "react";
import { NavFooter } from "@/components/ui/NavFooter";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex h-screen flex-col bg-game-bg">
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      <NavFooter />
    </div>
  );
};

export default MainLayout;
