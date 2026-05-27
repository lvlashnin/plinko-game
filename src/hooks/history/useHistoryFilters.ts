"use client";

import { useState } from "react";

export const useHistoryFilters = () => {
  const [selectedRisk, setSelectedRisk] = useState("all");
  const [selectedRows, setSelectedRows] = useState("all");

  return { selectedRisk, setSelectedRisk, selectedRows, setSelectedRows };
};
