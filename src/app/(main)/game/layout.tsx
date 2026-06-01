import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Plinko Game - Play",
  description: "Play Plinko game and win big!",
};

const GameLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return <div className="h-full w-full">{children}</div>;
};

export default GameLayout;
