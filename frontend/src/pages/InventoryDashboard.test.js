import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import InventoryDashboard from "./InventoryDashboard";
import { InventoryProvider } from "../contexts/InventoryContext";

jest.mock("recharts", () => {
  const React = require("react");
  const actual = jest.requireActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }) => React.cloneElement(children, { width: 500, height: 300 }),
  };
});

test("dashboard chart colors remain unchanged when they contrast with the theme", async () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "router", item: "XPON Router", movementType: "in", date: `${year}-01-01`, quantity: 1, uom: "piece", isPurchase: true, supplier: "Alpha", unitCost: 100 },
    { id: "cable", item: "Drop Cable", movementType: "in", date: `${year}-01-02`, quantity: 1, uom: "m", isPurchase: true, supplier: "Alpha", unitCost: 50 },
  ]));
  const { rerender } = render(<InventoryProvider><InventoryDashboard theme="blue" /></InventoryProvider>);
  const total = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  const items = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  await waitFor(() => expect(total.querySelector(".recharts-line-curve")).toHaveAttribute("stroke", "#2563eb"), { timeout: 10000 });
  await waitFor(() => expect(items.querySelector(".recharts-pie-sector path")).toHaveAttribute("fill", "#2563eb"), { timeout: 10000 });
  rerender(<InventoryProvider><InventoryDashboard theme="red" /></InventoryProvider>);
  await waitFor(() => expect(total.querySelector(".recharts-line-curve")).toHaveAttribute("stroke", "#2563eb"), { timeout: 10000 });
  await waitFor(() => expect(items.querySelector(".recharts-pie-sector path")).toHaveAttribute("fill", "#2563eb"), { timeout: 10000 });
}, 30000);

test("monthly item expenditure compares purchased inventory amounts in a donut", async () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "one", itemId: "XPON", item: "XPON Router AX", movementType: "in", date: `${year}-01-01`, quantity: 1, uom: "piece", isPurchase: true, supplier: "Supplier", unitCost: 100 },
    { id: "two", itemId: "DROP", item: "Drop Cable - 1km", movementType: "in", date: `${year}-01-02`, quantity: 3, uom: "m", isPurchase: true, supplier: "Supplier", unitCost: 100 },
    { id: "another", itemId: "DROP", item: "Drop Cable", movementType: "in", date: `${year}-01-03`, quantity: 2, uom: "m", isPurchase: true, supplier: "Supplier", unitCost: 50 },
    { id: "three", itemId: "ADSS", item: "ADSS Cable", movementType: "in", date: `${year}-03-01`, quantity: 2, uom: "m", isPurchase: true, supplier: "Supplier", unitCost: 100 },
    { id: "return", itemId: "DROP", item: "Drop Cable", movementType: "in", date: `${year}-01-04`, quantity: 99, uom: "m", isPurchase: false, supplier: "Supplier", unitCost: 100 },
    { id: "issue", itemId: "DROP", item: "Drop Cable", movementType: "out", date: `${year}-01-05`, quantity: 99, uom: "m", isPurchase: true, supplier: "Supplier", unitCost: 100 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  const monthlySection = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  const section = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  await waitFor(() => {
    expect(monthlySection.querySelector(".recharts-line-curve")).toHaveAttribute("d", expect.stringContaining("C"));
    expect(section.querySelectorAll(".recharts-pie-sector").length).toBeGreaterThanOrEqual(2);
  }, { timeout: 10000 });
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "01" } });
  const amounts = within(section).getByRole("table", { name: "Selected period item expenditure" });
  expect(within(amounts).getByRole("row", { name: "Xpon Routers KSh 100.00" })).toBeInTheDocument();
  expect(within(amounts).getByRole("row", { name: "Drop Cables KSh 400.00" })).toBeInTheDocument();
  expect(within(amounts).getByRole("row", { name: "Adss Cables KSh 0.00" })).toBeInTheDocument();
  expect(section).toHaveTextContent(`Jan ${year} · KSh 500.00`);
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "03" } });
  expect(within(amounts).getByRole("row", { name: "Adss Cables KSh 200.00" })).toBeInTheDocument();
  expect(section).toHaveTextContent(`Mar ${year} · KSh 200.00`);
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(within(section).getByText(`No purchase value for these items in Feb ${year}.`)).toBeInTheDocument();
  expect(within(amounts).getByRole("row", { name: "Drop Cables KSh 0.00" })).toBeInTheDocument();
}, 15000);

test("graph insights use purchased receipts and compare the configured items by year", () => {
  localStorage.clear();
  const year = 2027;
  const previous = year - 1;
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "previous", itemId: "ADSS", item: "ADSS Cable", movementType: "in", date: `${previous}-02-01`, quantity: 1, uom: "m", isPurchase: true, supplier: "Alpha", unitCost: 50 },
    { id: "one", itemId: "DROP", item: "Drop Cable", movementType: "in", date: `${year}-01-01`, quantity: 1, uom: "m", isPurchase: true, supplier: "Alpha", unitCost: 100 },
    { id: "two", itemId: "DROP", item: "Drop Cable", movementType: "in", date: `${year}-02-01`, quantity: 3, uom: "m", isPurchase: true, supplier: "Alpha", unitCost: 100 },
    { id: "three", itemId: "XPON", item: "XPON Router", movementType: "in", date: `${year}-02-02`, quantity: 2, uom: "piece", isPurchase: true, supplier: "Beta", unitCost: 100 },
    { id: "other", itemId: "BATTERY", item: "Battery", movementType: "in", date: `${year}-02-03`, quantity: 1, uom: "piece", isPurchase: true, supplier: "Gamma", unitCost: 50 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: String(year) } });
  const monthly = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  const item = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  const supplier = screen.getByRole("heading", { name: "Supplier expenditure" }).closest("section");
  expect(screen.queryByRole("heading", { name: "Highest material consumption" })).not.toBeInTheDocument();

  expect(within(monthly).getByText(/Feb was among the highest-spend months/)).toHaveTextContent(
    `KSh 550.00. Recorded purchase value for the same month in ${previous} was KSh 50.00`
  );
  expect(within(supplier).getByText(/Alpha \(unlinked\) was among the highest-value suppliers/)).toHaveTextContent(
    "KSh 400.00 (61.5% of purchase value)"
  );
  fireEvent.click(within(item).getByText("Inventory records"));
  const records = within(item).getByRole("table", { name: "Purchased inventory records" });
  expect(within(records).getByRole("row", { name: /2027-02-02 XPON Router 2 piece Beta KSh 100.00 KSh 200.00/ })).toBeInTheDocument();
  expect(within(records).getByRole("row", { name: /2027-01-01 Drop Cable 1 m Alpha KSh 100.00 KSh 100.00/ })).toBeInTheDocument();
  expect(within(records).queryByRole("row", { name: /Battery/ })).not.toBeInTheDocument();
  expect(within(item).getByText(/Drop Cables had the highest expenditure/)).toHaveTextContent(
    "KSh 400.00. Feb was its highest-spend month at KSh 300.00"
  );
  expect(item).toHaveTextContent("Xpon Routers");
  expect(item).toHaveTextContent("Adss Cables");
  expect(within(item).getByRole("row", { name: "Drop Cables KSh 400.00" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: String(previous) } });
  expect(within(item).getByText(/Adss Cables had the highest expenditure/)).toHaveTextContent("KSh 50.00");
  expect(within(item).getByRole("row", { name: "Adss Cables KSh 50.00" })).toBeInTheDocument();
  expect(within(item).getByRole("row", { name: "Drop Cables KSh 0.00" })).toBeInTheDocument();
});

test("dashboard period slicer filters all purchase summaries and records, and restores the annual view", () => {
  localStorage.clear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "previous", item: "ADSS 8 core cable", category: "Fiber", movementType: "in", date: "2026-01-02", quantity: 1, uom: "km", isPurchase: true, supplier: "Earlier", unitCost: 25 },
    { id: "january", item: "ADSS 8 core cable", category: "Fiber", movementType: "in", date: "2027-01-02", quantity: 2, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 100 },
    { id: "february", item: "ADSS 24 core cable", category: "Network", movementType: "in", date: "2027-02-02", quantity: 3, uom: "km", isPurchase: true, supplier: "Beta", unitCost: 100 },
    { id: "return", item: "ADSS 8 core cable", category: "Fiber", movementType: "in", date: "2027-01-03", quantity: 9, uom: "km", isPurchase: false, supplier: "Alpha", unitCost: 100 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "01" } });

  const total = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  const items = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  const quantities = screen.getByRole("heading", { name: "Monthly quantity purchased by item" }).closest("section");
  const categories = screen.getByRole("heading", { name: "Purchase expenditure by category" }).closest("section");
  const suppliers = screen.getByRole("heading", { name: "Supplier expenditure" }).closest("section");
  expect(screen.getByText("Monthly expenditure · Jan 2027").closest("section")).toHaveTextContent("KSh 200");
  expect(screen.getByText("ADSS cables expenditure").closest("section")).toHaveTextContent("KSh 200");
  expect(within(total).getByText(/Purchase value in Jan 2027/)).toHaveTextContent("KSh 200.00. Recorded purchase value for the same month in 2026 was KSh 25.00");
  expect(within(items).getByRole("row", { name: "Adss Cables KSh 200.00" })).toBeInTheDocument();
  expect(quantities).toHaveTextContent("ADSS 8 core had the highest purchased quantity");
  expect(categories).toHaveTextContent("Fiber was among the highest-value categories in Jan 2027");
  expect(suppliers).toHaveTextContent("Alpha (unlinked) was among the highest-value suppliers in Jan 2027");
  fireEvent.click(within(items).getByText("Inventory records"));
  fireEvent.click(within(quantities).getByText("Comparison inventory records"));
  expect(within(items).getByRole("table", { name: "Purchased inventory records" })).not.toHaveTextContent("2027-02-02");
  expect(within(quantities).getByRole("table", { name: "Purchased comparison inventory records" })).not.toHaveTextContent("ADSS 24 core cable");

  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(screen.getByText("Monthly expenditure · Feb 2027").closest("section")).toHaveTextContent("KSh 300");
  expect(quantities).toHaveTextContent("ADSS 24 core had the highest purchased quantity");
  expect(categories).toHaveTextContent("Network was among the highest-value categories");
  expect(suppliers).toHaveTextContent("Beta (unlinked) was among the highest-value suppliers");
  expect(within(items).getByRole("table", { name: "Purchased inventory records" })).not.toHaveTextContent("2027-01-02");

  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2026" } });
  expect(screen.getByLabelText("Period")).toHaveValue("02");
  expect(screen.getByText("Monthly expenditure · Feb 2026").closest("section")).toHaveTextContent("KSh 0");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "03" } });
  expect(screen.getByText("Monthly expenditure · Mar 2027").closest("section")).toHaveTextContent("KSh 0");
  expect(suppliers).toHaveTextContent("No supplier purchase value is available for Mar 2027");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "" } });
  expect(screen.getByText("Annual expenditure · 2027").closest("section")).toHaveTextContent("KSh 500");
  expect(within(items).getByRole("table", { name: "Purchased inventory records" })).toHaveTextContent("2027-01-02");
  expect(within(items).getByRole("table", { name: "Purchased inventory records" })).toHaveTextContent("2027-02-02");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2026" } });
  expect(screen.getByText("Annual expenditure · 2026").closest("section")).toHaveTextContent("KSh 25");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: new Date().getFullYear() === 2026 ? "2027" : "2026" } });
  expect(screen.queryByText("Low stock items")).not.toBeInTheDocument();
});

test("expenditure cards show rounded totals for the selected period", () => {
  localStorage.clear();
  localStorage.setItem("inventory-managed-suppliers", JSON.stringify([
    { id: "S1", name: "Renamed supplier" },
    { id: "S2", name: "Other supplier", archived: true },
  ]));
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "xpon", item: "XPON Router", movementType: "in", date: "2027-01-01", quantity: 2, uom: "piece", isPurchase: true, supplierId: "S1", supplier: "Old supplier", unitCost: 100.25 },
    { id: "drop", item: "Drop Cable", movementType: "in", date: "2027-01-02", quantity: 3, uom: "m", isPurchase: true, supplierId: "S2", supplier: "Other supplier", unitCost: 50 },
    { id: "eight", item: "ADSS 8 core cable", movementType: "in", date: "2027-01-03", quantity: 2, uom: "km", isPurchase: true, supplierId: "S1", supplier: "Old supplier", unitCost: 100 },
    { id: "legacy", item: "ADSS 8 core cable", movementType: "in", date: "2027-01-04", quantity: 1, uom: "km", isPurchase: true, supplier: "Old supplier", unitCost: 30 },
    { id: "twelve", item: "ADSS 12 core cable", movementType: "in", date: "2027-01-05", quantity: 1, uom: "km", isPurchase: true, supplierId: "S2", supplier: "Other supplier", unitCost: 40 },
    { id: "twenty-four", item: "ADSS 24 core cable", movementType: "in", date: "2027-02-01", quantity: 2, uom: "km", isPurchase: true, supplierId: "S1", supplier: "Renamed supplier", unitCost: 60 },
    { id: "forty-eight", item: "ADSS 48 core cable", movementType: "in", date: "2027-02-02", quantity: 1, uom: "km", isPurchase: true, supplierId: "S2", supplier: "Other supplier", unitCost: 80 },
    { id: "unknown-core", item: "ADSS cable", movementType: "in", date: "2027-01-06", quantity: 1, uom: "km", isPurchase: true, supplierId: "S2", supplier: "Other supplier", unitCost: 20 },
    { id: "return", item: "XPON Router", movementType: "in", date: "2027-01-07", quantity: 5, uom: "piece", isPurchase: false, supplierId: "S1", supplier: "Old supplier", unitCost: 100 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "01" } });
  const router = screen.getByText("Xpon routers expenditure").closest("section");
  const drop = screen.getByText("Drop cables expenditure").closest("section");
  const adss = screen.getByText("ADSS cables expenditure").closest("section");
  expect(screen.getByText("Monthly expenditure · Jan 2027").closest("section")).not.toHaveTextContent("Purchased Stock In");
  expect(router).not.toHaveTextContent("Purchased Stock In");
  expect(adss).not.toHaveTextContent("Purchased Stock In");
  expect(drop).not.toHaveTextContent("Purchased Stock In");
  expect(within(router).getByText("KSh 201")).toBeInTheDocument();
  expect(within(drop).getByText("KSh 150")).toBeInTheDocument();
  expect(within(adss).getByText("KSh 290")).toBeInTheDocument();
  expect(screen.queryByLabelText("ADSS cable type")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(within(router).getByText("KSh 0")).toBeInTheDocument();
  expect(within(drop).getByText("KSh 0")).toBeInTheDocument();
  expect(within(adss).getByText("KSh 200")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "" } });
  expect(screen.getByLabelText("Period")).toHaveDisplayValue("Annual");
  expect(within(adss).getByText("KSh 490")).toBeInTheDocument();
  expect(screen.getByText("Annual expenditure · 2027").closest("section")).toHaveTextContent("KSh 841");
  expect(screen.queryByText("Low stock items")).not.toBeInTheDocument();
}, 30000);

test("monthly total, quantity and supplier charts stack in the left dashboard column", () => {
  localStorage.clear();
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  const total = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  const quantity = screen.getByRole("heading", { name: "Monthly quantity purchased by item" }).closest("section");
  const supplier = screen.getByRole("heading", { name: "Supplier expenditure" }).closest("section");
  const item = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  expect(total.closest(".procurement-dashboard__column")).toBe(quantity.closest(".procurement-dashboard__column"));
  expect(supplier.closest(".procurement-dashboard__column")).toBe(quantity.closest(".procurement-dashboard__column"));
  expect(total.closest(".procurement-dashboard__column")).not.toBe(item.closest(".procurement-dashboard__column"));
});

test("supplier inventory records follow supplier and period filters", () => {
  localStorage.clear();
  localStorage.setItem("inventory-managed-suppliers", JSON.stringify([
    { id: "S1", name: "Alpha" },
    { id: "S2", name: "Beta" },
  ]));
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "previous", item: "Earlier battery", movementType: "in", date: "2026-01-02", quantity: 1, uom: "piece", unitCost: 10, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "battery", item: "Battery", movementType: "in", date: "2027-01-02", quantity: 2, uom: "piece", unitCost: 25.5, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "cable", item: "Cable", movementType: "in", date: "2027-02-01", quantity: 3, uom: "m", unitCost: 10, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "other", item: "Switch", movementType: "in", date: "2027-01-03", quantity: 1, uom: "piece", unitCost: 100, isPurchase: true, supplierId: "S2", supplier: "Beta" },
    { id: "return", item: "Returned item", movementType: "in", date: "2027-01-04", quantity: 1, uom: "piece", isPurchase: false, supplierId: "S1", supplier: "Alpha" },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.click(screen.getByText("Supplier inventory records"));
  const table = screen.getByRole("table", { name: "Supplier inventory records" });
  expect(table).toHaveTextContent("Switch");
  expect(table).not.toHaveTextContent("Returned item");
  fireEvent.change(screen.getByLabelText("Supplier"), { target: { value: "id:S1" } });
  expect(within(table).getByRole("row", { name: "2027-01-02 Battery Alpha 2 piece KSh 25.50 KSh 51.00" })).toBeInTheDocument();
  expect(table).toHaveTextContent("Cable");
  expect(table).not.toHaveTextContent("Switch");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(table).toHaveTextContent("Cable");
  expect(table).not.toHaveTextContent("Battery");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "03" } });
  expect(table).toHaveTextContent("No purchased inventory records in Mar 2027.");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "" } });
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2026" } });
  expect(table).toHaveTextContent("Earlier battery");
  expect(table).not.toHaveTextContent("Cable");
});

test("monthly material expenditure follows item, supplier, year and period selections", async () => {
  localStorage.clear();
  localStorage.setItem("inventory-managed-suppliers", JSON.stringify([
    { id: "S1", name: "Alpha" }, { id: "S2", name: "Beta" },
  ]));
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "a", itemId: "M1", item: "Cable", movementType: "in", date: "2027-01-02", quantity: 2, unitCost: 25, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "b", itemId: "M1", item: "Cable renamed", movementType: "in", date: "2027-02-02", quantity: 3, unitCost: 10, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "c", itemId: "M1", item: "Cable", movementType: "in", date: "2027-01-03", quantity: 1, unitCost: 70, isPurchase: true, supplierId: "S2", supplier: "Beta" },
    { id: "other", itemId: "M2", item: "Cable", movementType: "in", date: "2027-01-04", quantity: 1, unitCost: 200, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "legacy", item: "Legacy cable", movementType: "in", date: "2027-01-05", quantity: 1, unitCost: 15, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "previous", itemId: "M1", item: "Cable", movementType: "in", date: "2026-01-01", quantity: 1, unitCost: 12, isPurchase: true, supplierId: "S1", supplier: "Alpha" },
    { id: "return", itemId: "M1", item: "Cable", movementType: "in", date: "2027-01-06", quantity: 99, unitCost: 100, isPurchase: false, supplierId: "S1", supplier: "Alpha" },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  const section = screen.getByRole("region", { name: "Monthly material purchase" });
  fireEvent.change(within(section).getByLabelText("Material"), { target: { value: "id:M1" } });
  expect(within(section).getByRole("img", { name: "Monthly material purchase expenditure line chart" })).toBeInTheDocument();
  fireEvent.click(within(section).getByText("Monthly material values"));
  const table = within(section).getByRole("table", { name: "Monthly material purchase values" });
  expect(within(table).getByRole("row", { name: "Jan KSh 120.00" })).toBeInTheDocument();
  expect(within(table).getByRole("row", { name: "Feb KSh 30.00" })).toBeInTheDocument();
  expect(within(table).getByRole("row", { name: "Mar KSh 0.00" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Supplier"), { target: { value: "id:S1" } });
  expect(within(table).getByRole("row", { name: "Jan KSh 50.00" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(within(table).getByRole("row", { name: "Feb KSh 30.00" })).toBeInTheDocument();
  expect(within(table).queryByRole("row", { name: /Jan/ })).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2026" } });
  expect(section).toHaveTextContent("No material purchases in Feb 2026.");
  expect(within(table).getByRole("row", { name: "Feb KSh 0.00" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "01" } });
  expect(within(table).getByRole("row", { name: "Jan KSh 12.00" })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(within(section).getByLabelText("Material"), { target: { value: "id:M2" } });
  expect(within(table).getByRole("row", { name: "Jan KSh 200.00" })).toBeInTheDocument();
  fireEvent.change(within(section).getByLabelText("Material"), { target: { value: 'unlinked:["legacy cable",""]' } });
  expect(within(table).getByRole("row", { name: "Jan KSh 15.00" })).toBeInTheDocument();
}, 30000);

test("supplier selection filters the entire dashboard and shows monthly supplier expenditure", async () => {
  localStorage.clear();
  localStorage.setItem("inventory-managed-suppliers", JSON.stringify([
    { id: "S1", name: "Alpha renamed" },
    { id: "S2", name: "Beta", archived: true },
  ]));
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "prev", item: "Drop Cable", category: "Fiber", movementType: "in", date: "2026-01-01", quantity: 1, unitCost: 25, isPurchase: true, supplierId: "S1", supplier: "Alpha old" },
    { id: "adss", item: "ADSS 8 core cable", category: "Fiber", movementType: "in", date: "2027-01-01", quantity: 2, unitCost: 100, isPurchase: true, supplierId: "S1", supplier: "Alpha old" },
    { id: "legacy", item: "XPON Router", category: "Network", movementType: "in", date: "2027-01-02", quantity: 1, unitCost: 30, isPurchase: true, supplier: "Alpha old" },
    { id: "drop", item: "Drop Cable", category: "Fiber", movementType: "in", date: "2027-02-01", quantity: 3, unitCost: 50, isPurchase: true, supplierId: "S1", supplier: "Alpha renamed" },
    { id: "other", item: "ADSS 24 core cable", category: "Network", movementType: "in", date: "2027-01-03", quantity: 4, unitCost: 100, isPurchase: true, supplierId: "S2", supplier: "Beta" },
    { id: "return", item: "ADSS 8 core cable", movementType: "in", date: "2027-01-04", quantity: 99, unitCost: 100, isPurchase: false, supplierId: "S1", supplier: "Alpha old" },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  const supplierSection = screen.getByRole("heading", { name: "Supplier expenditure" }).closest("section");
  fireEvent.change(within(supplierSection).getByLabelText("Supplier"), { target: { value: "id:S1" } });
  await waitFor(() => expect(supplierSection.querySelector(".recharts-bar")).toBeInTheDocument(), { timeout: 10000 });
  expect(screen.getByText("Annual expenditure · 2027").closest("section")).toHaveTextContent("KSh 380");
  expect(screen.getByText("Xpon routers expenditure").closest("section")).toHaveTextContent("KSh 30");
  expect(screen.getByText("ADSS cables expenditure").closest("section")).toHaveTextContent("KSh 200");
  expect(screen.getByText("Drop cables expenditure").closest("section")).toHaveTextContent("KSh 150");
  expect(supplierSection).toHaveTextContent("Alpha renamed (S1) accounted for KSh 380.00");
  fireEvent.click(within(supplierSection).getByText("Monthly supplier values"));
  const monthly = within(supplierSection).getByRole("table", { name: "Monthly supplier expenditure" });
  expect(within(monthly).getByRole("row", { name: "Jan KSh 230.00" })).toBeInTheDocument();
  expect(within(monthly).getByRole("row", { name: "Feb KSh 150.00" })).toBeInTheDocument();
  expect(within(monthly).getByRole("row", { name: "Mar KSh 0.00" })).toBeInTheDocument();
  const quantities = screen.getByRole("heading", { name: "Monthly quantity purchased by item" }).closest("section");
  fireEvent.click(within(quantities).getByText("Total ADSS quantities"));
  expect(within(quantities).getByRole("row", { name: "ADSS 8 core 2" })).toBeInTheDocument();
  expect(within(quantities).getByRole("row", { name: "ADSS 24 core 0" })).toBeInTheDocument();
  const category = screen.getByRole("heading", { name: "Purchase expenditure by category" }).closest("section");
  expect(category).toHaveTextContent("Fiber was among the highest-value categories");
  const items = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  fireEvent.click(within(items).getByText("Inventory records"));
  expect(within(items).getByRole("table", { name: "Purchased inventory records" })).not.toHaveTextContent("Beta");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "01" } });
  expect(screen.getByText("Monthly expenditure · Jan 2027").closest("section")).toHaveTextContent("KSh 230");
  expect(within(monthly).getByRole("row", { name: "Jan KSh 230.00" })).toBeInTheDocument();
  expect(within(monthly).queryByRole("row", { name: /Feb/ })).not.toBeInTheDocument();
  const total = screen.getByRole("heading", { name: "Monthly total expenditure" }).closest("section");
  expect(total).toHaveTextContent("Recorded purchase value for the same month in 2026 was KSh 25.00");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2026" } });
  expect(within(supplierSection).getByLabelText("Supplier")).toHaveValue("id:S1");
  expect(screen.getByText("Monthly expenditure · Jan 2026").closest("section")).toHaveTextContent("KSh 25");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(within(supplierSection).getByLabelText("Supplier"), { target: { value: "id:S2" } });
  expect(screen.getByText("Monthly expenditure · Jan 2027").closest("section")).toHaveTextContent("KSh 400");
  expect(supplierSection).toHaveTextContent("Beta (Archived) (S2)");
  fireEvent.change(screen.getByLabelText("Period"), { target: { value: "02" } });
  expect(screen.getByText("Monthly expenditure · Feb 2027").closest("section")).toHaveTextContent("KSh 0");
  fireEvent.change(within(supplierSection).getByLabelText("Supplier"), { target: { value: "" } });
  expect(screen.getByText("Monthly expenditure · Feb 2027").closest("section")).toHaveTextContent("KSh 150");
}, 40000);

test("ambiguous legacy supplier names remain separate from identified suppliers", () => {
  localStorage.clear();
  localStorage.setItem("inventory-managed-suppliers", JSON.stringify([{ id: "S1", name: "Shared" }, { id: "S2", name: "Shared" }]));
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "one", item: "Drop Cable", movementType: "in", date: "2027-01-01", quantity: 1, unitCost: 100, isPurchase: true, supplierId: "S1", supplier: "Shared" },
    { id: "two", item: "Drop Cable", movementType: "in", date: "2027-01-02", quantity: 1, unitCost: 200, isPurchase: true, supplierId: "S2", supplier: "Shared" },
    { id: "unknown", item: "Drop Cable", movementType: "in", date: "2027-01-03", quantity: 1, unitCost: 50, isPurchase: true, supplier: "Shared" },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2027" } });
  fireEvent.change(screen.getByLabelText("Supplier"), { target: { value: "id:S1" } });
  expect(screen.getByText("Annual expenditure · 2027").closest("section")).toHaveTextContent("KSh 100");
  fireEvent.change(screen.getByLabelText("Supplier"), { target: { value: "name:shared" } });
  expect(screen.getByText("Annual expenditure · 2027").closest("section")).toHaveTextContent("KSh 50");
});

test("monthly quantity chart compares ADSS core counts without drop cables or routers", async () => {
  localStorage.clear();
  const year = 2027;
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "router", item: "XPON Router", movementType: "in", date: `${year}-01-01`, quantity: 4, uom: "piece", isPurchase: true, supplier: "Alpha", unitCost: 2500 },
    { id: "drop", item: "Drop Cable", movementType: "in", date: `${year}-01-02`, quantity: 6, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 500 },
    { id: "eight", item: "8-Core Cable", category: "ADSS Cables", movementType: "in", date: `${year}-01-01`, quantity: 2, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 1000 },
    { id: "twelve", item: "ADSS Cable 12-Core", movementType: "in", date: `${year}-02-01`, quantity: 7, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 500 },
    { id: "twenty-four", item: "24 core ADSS Cable", movementType: "in", date: `${year}-01-02`, quantity: 11, uom: "km", isPurchase: true, supplier: "Beta", unitCost: 300 },
    { id: "forty-eight", item: "ADSS-48C Cable", movementType: "in", date: `${year}-03-01`, quantity: 13, uom: "km", isPurchase: true, supplier: "Beta", unitCost: 200 },
    { id: "other-adss", item: "ADSS Cable", movementType: "in", date: `${year}-01-05`, quantity: 3, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 400 },
    { id: "not-purchase", item: "ADSS 8 core cable", movementType: "in", date: `${year}-01-03`, quantity: 99, uom: "km", isPurchase: false, supplier: "Alpha", unitCost: 1000 },
    { id: "unrelated", item: "8 Core Drop Cable", movementType: "in", date: `${year}-01-04`, quantity: 100, uom: "km", isPurchase: true, supplier: "Beta", unitCost: 1000 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: String(year) } });
  const section = screen.getByRole("heading", { name: "Monthly quantity purchased by item" }).closest("section");
  await waitFor(() => expect(section.querySelectorAll(".recharts-line-curve")).toHaveLength(4), { timeout: 10000 });
  expect(section).not.toHaveTextContent("Xpon Routers");
  expect(section).not.toHaveTextContent("Drop Cables");
  expect(section).toHaveTextContent("8 core");
  expect(section).toHaveTextContent("12 core");
  expect(section).toHaveTextContent("24 core");
  expect(section).toHaveTextContent("48 core");
  expect(section).not.toHaveTextContent("KSh");

  fireEvent.click(within(section).getByText("Monthly quantities"));
  const monthlyQuantities = within(section).getByRole("table", { name: "Monthly item purchase quantities" });
  expect(within(monthlyQuantities).getByRole("row", { name: "Jan 2 0 11 0" })).toBeInTheDocument();
  expect(within(monthlyQuantities).getByRole("row", { name: "Feb 0 7 0 0" })).toBeInTheDocument();
  expect(within(monthlyQuantities).getByRole("row", { name: "Mar 0 0 0 13" })).toBeInTheDocument();
  expect(within(section).getByText(/ADSS 48 core had the highest purchased quantity/)).toHaveTextContent(
    "in 2027, at 13."
  );
  fireEvent.click(within(section).getByText("Total ADSS quantities"));
  const adssTotals = within(section).getByRole("table", { name: "Total purchased ADSS quantities by core" });
  expect(within(adssTotals).getByRole("row", { name: "ADSS 8 core 2" })).toBeInTheDocument();
  expect(within(adssTotals).getByRole("row", { name: "ADSS 12 core 7" })).toBeInTheDocument();
  expect(within(adssTotals).getByRole("row", { name: "ADSS 24 core 11" })).toBeInTheDocument();
  expect(within(adssTotals).getByRole("row", { name: "ADSS 48 core 13" })).toBeInTheDocument();

  fireEvent.click(within(section).getByText("Comparison inventory records"));
  const records = within(section).getByRole("table", { name: "Purchased comparison inventory records" });
  expect(within(records).queryByRole("row", { name: /Drop Cable/ })).not.toBeInTheDocument();
  expect(within(records).getByRole("row", { name: /2027-01-01 ADSS 8 core 8-Core Cable 2 km Alpha/ })).toBeInTheDocument();
  expect(within(records).getByRole("row", { name: /2027-01-02 ADSS 24 core 24 core ADSS Cable 11 km Beta/ })).toBeInTheDocument();
  expect(within(records).queryByRole("row", { name: /XPON Router/ })).not.toBeInTheDocument();
  expect(within(records).queryByRole("row", { name: /ADSS Cable 3 km/ })).not.toBeInTheDocument();
  expect(within(records).queryByRole("row", { name: /not-purchase|8 core cable 99/ })).not.toBeInTheDocument();
  expect(within(records).queryByRole("row", { name: /8 Core Drop Cable/ })).not.toBeInTheDocument();
}, 15000);

test("drop cable purchases alone do not populate the ADSS quantity comparison", () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "drop", item: "Drop Cable", movementType: "in", date: `${year}-01-01`, quantity: 6, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 500 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  const section = screen.getByRole("heading", { name: "Monthly quantity purchased by item" }).closest("section");
  expect(within(section).getByText(`No purchased comparison-item records in ${year}.`, { selector: "p" })).toBeInTheDocument();
  expect(within(section).queryByText("Monthly quantities")).not.toBeInTheDocument();
  const expenditure = screen.getByRole("heading", { name: "Monthly expenditure by item" }).closest("section");
  expect(expenditure).toHaveTextContent("Drop Cables");
});

test("insights explain zero-value purchase data without dividing by zero", () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "zero", itemId: "cable", item: "Cable", movementType: "in", date: `${year}-01-01`, quantity: 1, uom: "m", isPurchase: true, supplier: "Alpha", unitCost: 0 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  expect(screen.getByText(`No purchase value was recorded in ${year}, so there is no peak spending month.`)).toBeInTheDocument();
  expect(screen.getByText(`No purchase value is available for Xpon Routers, Drop Cables, or Adss Cables in ${year}.`)).toBeInTheDocument();
  expect(screen.getByText(`No supplier purchase value is available for ${year}.`)).toBeInTheDocument();
});

test("insights explain when there are no recorded purchases or issues", () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  expect(screen.getByText(`No purchase value was recorded in ${year}, so there is no peak spending month.`)).toBeInTheDocument();
  expect(screen.getByText(`No purchase value is available for Xpon Routers, Drop Cables, or Adss Cables in ${year}.`)).toBeInTheDocument();
  expect(screen.getByText(`No supplier purchase value is available for ${year}.`)).toBeInTheDocument();
});

test("category expenditure renders a pie chart and retains category totals", async () => {
  localStorage.clear();
  const year = new Date().getFullYear();
  localStorage.setItem("inventory-stock-movements", JSON.stringify([
    { id: "one", itemId: "ITM-1", item: "Cable", category: "Fiber", movementType: "in", date: `${year}-01-01`, quantity: 2, uom: "km", isPurchase: true, supplier: "Alpha", unitCost: 100 },
    { id: "two", itemId: "ITM-2", item: "Battery", category: "Power", movementType: "in", date: `${year}-01-02`, quantity: 1, uom: "piece", isPurchase: true, supplier: "Beta", unitCost: 100 },
  ]));
  render(<InventoryProvider><InventoryDashboard /></InventoryProvider>);
  const section = screen.getByRole("heading", { name: "Purchase expenditure by category" }).closest("section");
  await waitFor(() => expect(section.querySelectorAll(".recharts-pie-sector")).toHaveLength(2), { timeout: 10000 });
  expect(within(section).getByText(/Fiber was among the highest-value categories/)).toHaveTextContent("KSh 200.00 (66.7%");
  fireEvent.click(within(section).getByText("Category values"));
  expect(within(section).getByRole("row", { name: /Power.*KSh 100.00/ })).toBeInTheDocument();
}, 15000);
