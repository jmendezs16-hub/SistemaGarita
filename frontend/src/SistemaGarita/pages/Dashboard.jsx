import { Box, Paper, Typography, Tabs, Tab, CircularProgress, Grid } from "@mui/material";
import { useContext, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import { AuthContext } from "../../auth/context/AuthContext";
import { useAllLogsVisitasQuery } from "../../hooks/useAllLogsVisitasQuery";
import { fixUTF8 } from "../../helpers/funciones";
import { getTipoVisitaLabel } from "../constants/tiposVisitaMap";

const PIE_COLORS = [
  "#2E7D32", "#66BB6A", "#1F7A5B", "#A5D6A7",
  "#0E7C66", "#38bb6c", "#81C784", "#157347",
];

const MESES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
];

const formatMonth = (ym) => {
  const [year, month] = ym.split("-");
  const idx = Number(month) - 1;
  return `${MESES[idx] || month} ${year}`;
};

// Módulos que permiten ver datos de otros (no "vecino puro").
const MODULOS_VISTA_AMPLIA = [3, 5, 6, 7];

export const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState(0);

  const modulos = useMemo(
    () => (user?.roles || []).map(Number),
    [user?.roles]
  );
  const isVecinoPuro = useMemo(
    () => !MODULOS_VISTA_AMPLIA.some((m) => modulos.includes(m)),
    [modulos]
  );

  // Un vecino puro solo ve sus propios registros; los demás ven todo (hasta 100).
  const queryParams = useMemo(
    () => (isVecinoPuro ? { usercode: String(user?.name || "") } : {}),
    [isVecinoPuro, user?.name]
  );
  const { data: logs = [], isLoading, isError } =
    useAllLogsVisitasQuery(queryParams);

  // ---- Agregaciones ----
  const topBy = (rows, getKey, limit = 7) => {
    const map = new Map();
    rows.forEach((row) => {
      const key = getKey(row);
      if (!key) return;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);
  };

  const visitasPorMes = useMemo(() => {
    const map = new Map();
    logs.forEach((row) => {
      const fecha = row.fechaHoraIngreso;
      if (!fecha) return;
      const ym = String(fecha).slice(0, 7); // YYYY-MM
      map.set(ym, (map.get(ym) || 0) + 1);
    });
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, value]) => ({ name: formatMonth(ym), value }));
  }, [logs]);

  const topVisitantes = useMemo(
    () => topBy(logs, (r) => fixUTF8(r.nombreVisitante)),
    [logs]
  );
  const topVecinos = useMemo(
    () => topBy(logs, (r) => fixUTF8(r.nombreVecino)),
    [logs]
  );
  const topSeguridad = useMemo(
    () => topBy(logs, (r) => r.nombreUsuarioRegistro),
    [logs]
  );

  const tipoVisitaData = useMemo(
    () => topBy(logs, (r) => getTipoVisitaLabel(r.idTipoVisita), 10),
    [logs]
  );
  const tipoVehiculoData = useMemo(
    () => topBy(logs, (r) => fixUTF8(r.tipoVehiculo), 10),
    [logs]
  );
  const visitasPorHora = useMemo(() => {
    const counts = new Array(24).fill(0);
    logs.forEach((row) => {
      const fecha = row.fechaHoraIngreso;
      if (!fecha) return;
      const hora = Number(String(fecha).slice(11, 13));
      if (!Number.isNaN(hora) && hora >= 0 && hora < 24) counts[hora] += 1;
    });
    return counts.map((value, hora) => ({
      name: `${String(hora).padStart(2, "0")}:00`,
      value,
    }));
  }, [logs]);

  // ---- KPIs (resumen rápido) ----
  const kpis = useMemo(() => {
    const total = logs.length;
    const enCurso = logs.filter(
      (r) => String(r.estadoVisita || "").trim().toLowerCase() === "en curso"
    ).length;
    const preregistradas = logs.filter((r) => r.idTipoVisita === 1).length;
    const pctPrereg = total ? Math.round((preregistradas / total) * 100) : 0;
    const visitantesUnicos = new Set(
      logs.map((r) => fixUTF8(r.nombreVisitante)).filter(Boolean)
    ).size;
    return [
      { label: "Total visitas", value: total },
      { label: "En curso", value: enCurso },
      { label: "Preregistradas", value: `${pctPrereg}%` },
      { label: "Visitantes únicos", value: visitantesUnicos },
    ];
  }, [logs]);

  // ---- Configuración de gráficas (modules: [] = visible para todos) ----
  const allCharts = [
    {
      key: "mes",
      label: "Visitas por mes",
      modules: [],
      data: visitasPorMes,
      color: "#2E7D32",
      type: "bar",
      layout: "vertical",
    },
    {
      key: "horas",
      label: "Horas pico",
      modules: [5, 6],
      data: visitasPorHora,
      color: "#2E7D32",
      type: "bar",
      layout: "vertical",
    },
    {
      key: "visitantes",
      label: "Visitantes frecuentes",
      modules: [],
      data: topVisitantes,
      color: "#1F7A5B",
      type: "bar",
      layout: "horizontal",
    },
    {
      key: "vecinos",
      label: "Vecinos con más visitas",
      modules: [6],
      data: topVecinos,
      color: "#38bb6c",
      type: "bar",
      layout: "horizontal",
    },
    {
      key: "seguridad",
      label: "Seguridad con más accesos",
      modules: [6, 9],
      data: topSeguridad,
      color: "#0E7C66",
      type: "bar",
      layout: "horizontal",
    },
    {
      key: "tipoVisita",
      label: "Tipo de visita",
      modules: [],
      data: tipoVisitaData,
      type: "pie",
    },
    {
      key: "tipoVehiculo",
      label: "Tipo de vehículo",
      modules: [3],
      data: tipoVehiculoData,
      type: "pie",
    },
  ];

  const charts = allCharts.filter(
    (c) => c.modules.length === 0 || c.modules.some((m) => modulos.includes(m))
  );

  const safeTab = Math.min(activeTab, Math.max(0, charts.length - 1));
  const currentChart = charts[safeTab];

  const cardPaper = {
    width: "100%",
    maxWidth: "1040px",
    bgcolor: "#FFFFFF",
    borderRadius: "18px",
    p: { xs: 2, md: 4 },
    boxShadow: "0 10px 30px rgba(16,43,29,0.10)",
    border: "1px solid rgba(56,187,108,0.18)",
  };
  const iconBadge = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    borderRadius: "50%",
    bgcolor: "rgba(56,187,108,0.12)",
    color: "#1F7A5B",
  };

  const renderChart = () => {
    if (isLoading) {
      return (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      );
    }
    if (isError) {
      return (
        <Typography sx={{ textAlign: "center", color: "#9A3B2E", py: 6 }}>
          No se pudieron cargar los datos.
        </Typography>
      );
    }
    if (!currentChart || currentChart.data.length === 0) {
      return (
        <Typography
          sx={{ textAlign: "center", color: "#6B8F7D", fontStyle: "italic", py: 6 }}
        >
          Aún no hay datos suficientes para esta gráfica.
        </Typography>
      );
    }

    if (currentChart.type === "pie") {
      return (
        <ResponsiveContainer width="100%" height={380}>
          <PieChart>
            <Pie
              data={currentChart.data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={120}
              paddingAngle={2}
              label={(e) => `${e.name}: ${e.value}`}
            >
              {currentChart.data.map((entry, i) => (
                <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => [`${v}`, "Visitas"]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    const isHorizontal = currentChart.layout === "horizontal";

    return (
      <ResponsiveContainer width="100%" height={380}>
        {isHorizontal ? (
          <BarChart
            data={currentChart.data}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 8, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#EDF2EF" />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={150}
              tick={{ fontSize: 12, fill: "#1F3D2B" }}
            />
            <Tooltip formatter={(v) => [`${v}`, "Visitas"]} />
            <Bar
              dataKey="value"
              name="Visitas"
              fill={currentChart.color}
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        ) : (
          <BarChart
            data={currentChart.data}
            margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#EDF2EF" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#1F3D2B" }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [`${v}`, "Visitas"]} />
            <Bar
              dataKey="value"
              name="Visitas"
              fill={currentChart.color}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        px: { xs: 1.5, md: 3 },
        py: { xs: 2, md: 3 },
      }}
    >
      <Paper elevation={3} sx={cardPaper}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            mb: 3,
          }}
        >
          <Box sx={iconBadge}>
            <InsightsOutlinedIcon sx={{ fontSize: 32 }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              color: "#1F3D2B",
              textAlign: "center",
              letterSpacing: "0.4px",
              fontSize: { xs: "1.5rem", sm: "1.7rem", md: "2rem" },
            }}
          >
            Dashboard
          </Typography>
          <Box sx={{ width: 64, height: 4, borderRadius: 2, bgcolor: "#38bb6c" }} />
          <Typography sx={{ color: "#6B8F7D", fontSize: "0.9rem", textAlign: "center" }}>
            {isVecinoPuro
              ? "Resumen de tus visitas registradas."
              : "Resumen de la actividad de visitas de la comunidad."}
          </Typography>
        </Box>

        {!isLoading && !isError && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {kpis.map((kpi) => (
              <Grid item xs={6} md={3} key={kpi.label}>
                <Box
                  sx={{
                    height: "100%",
                    borderRadius: "14px",
                    p: 2,
                    bgcolor: "#F6FBF8",
                    border: "1px solid rgba(56,187,108,0.22)",
                    textAlign: "center",
                  }}
                >
                  <Typography
                    sx={{ fontWeight: 800, fontSize: "1.8rem", color: "#1F7A5B", lineHeight: 1.1 }}
                  >
                    {kpi.value}
                  </Typography>
                  <Typography
                    sx={{ fontSize: "0.8rem", color: "#5B6B63", mt: 0.5, fontWeight: 600 }}
                  >
                    {kpi.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}

        <Box sx={{ borderBottom: 1, borderColor: "rgba(56,187,108,0.25)", mb: 2 }}>
          <Tabs
            value={safeTab}
            onChange={(_, v) => setActiveTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 700,
                color: "#5B6B63",
              },
              "& .Mui-selected": { color: "#1F7A5B !important" },
              "& .MuiTabs-indicator": { backgroundColor: "#2E7D32", height: 3 },
            }}
          >
            {charts.map((c) => (
              <Tab key={c.key} label={c.label} />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ minHeight: 380 }}>{renderChart()}</Box>
      </Paper>
    </Box>
  );
};
