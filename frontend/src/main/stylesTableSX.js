const useStylesTableSX = () => ({
  tableContainer: {
    borderRadius: "12px",
    boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
    overflowX: "auto",
  },
  table: {
    minWidth: 900,
  },
  tableHeadRows: { backgroundColor: "#003865" },
  tableHeadCell: {
    color: "#FFFFFF",
    fontWeight: "bold",
    textAlign: "center",
    whiteSpace: "nowrap",
  },
  tableBodyRows: {
    "&:nth-of-type(odd)": { backgroundColor: "#F8FAFB" },
    "&:hover": { backgroundColor: "#E6F7F9" },
    "& .MuiTableCell-root": {
      textAlign: "center",
      textWrap: "wrap",
    },
  },
  tableBodyCell: { color: "#007C91", fontWeight: "bold" },
  tableBodyCellOptions: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
  },
  paperFilterContainer: {
    padding: "16px",
    marginBottom: "16px",
    backgroundColor: "#F8F9FA",
  },
  GridFilterItem: {
    display: "flex",
    justifyContent: { xs: "flex-start", md: "flex-end" },
    alignItems: "center",
    gap: 1,
  },
  GridFilterItemB: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
    marginTop: "0.5%",
    gap: 1,
  },
  tableBoxDynamicRows: { margin: 1, padding: 2, backgroundColor: "#f8f9fa" },
  tableHeadDynamicRows: {
    "& .MuiTableCell-root": {
      color: "#e0e0e0",
      fontWeight: "bold",
      textAlign: "center",
    },
  },
  // Dashboard styles
  dashboardContainer: {
    marginBottom: "16px",
    padding: 0,
  },
  dashboardHeader: {
    borderRadius: "12px 12px 0 0",
    padding: "16px",
    backgroundColor: "#003865",
    color: "white",
  },
  metricsContainer: {
    padding: "16px",
  },
  metricsGrid: {
    marginBottom: "16px",
  },
  cardDashboard: {
    height: "100%",
    border: "1px solid rgba(88, 93, 99, 0.2)",
    borderRight: "2px solid #898a8bff",
    borderBottom: "3px solid #898a8bff",
    borderRadius: "8px",
  },
  cardContent: {
    padding: "16px",
  },
  tabsContainer: {
    borderBottom: "1px solid #e0e0e0",
  },
  tabContent: {
    padding: "16px",
  },
  paperSummary: {
    padding: "16px",
    height: "100%",
  },
  paperDetail: {
    padding: "16px",
    textAlign: "center",
  },
  divider: {
    marginBottom: "16px",
  },
  totalesTabla: {
    fontWeight: "bold",
    padding: "20px",
  },
});

export { useStylesTableSX };
