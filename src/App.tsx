import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Role = "Fleet Manager" | "Driver" | "Maintenance Officer";
type VehicleStatus = "Active" | "In service" | "Maintenance" | "Out of service";
type Vehicle = {
  id: number;
  unit: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  type: string;
  status: VehicleStatus;
  driver: string;
  mileage: number;
  nextService: string;
};

const roleAccounts: Record<Role, { email: string; password: string; name: string; subtitle: string }> = {
  "Fleet Manager": {
    email: "manager@northstarfleet.com",
    password: "Fleet@2025",
    name: "Olivia Bennett",
    subtitle: "Operations & fleet control",
  },
  Driver: {
    email: "driver@northstarfleet.com",
    password: "Driver@2025",
    name: "Marcus Reed",
    subtitle: "Unit TRK-204",
  },
  "Maintenance Officer": {
    email: "service@northstarfleet.com",
    password: "Service@2025",
    name: "Ethan Cole",
    subtitle: "Maintenance operations",
  },
};

const initialVehicles: Vehicle[] = [
  { id: 1, unit: "TRK-204", make: "Freightliner", model: "Cascadia", year: 2023, plate: "TX-84K-29", type: "Heavy-duty truck", status: "Active", driver: "Marcus Reed", mileage: 84291, nextService: "2025-03-18" },
  { id: 2, unit: "TRK-187", make: "Volvo", model: "VNL 860", year: 2022, plate: "IL-73P-16", type: "Heavy-duty truck", status: "Maintenance", driver: "Amelia Hart", mileage: 126840, nextService: "2025-02-28" },
  { id: 3, unit: "DLV-092", make: "Isuzu", model: "NPR-HD", year: 2024, plate: "CA-19N-58", type: "Delivery truck", status: "Active", driver: "Noah Ellis", mileage: 32108, nextService: "2025-04-06" },
  { id: 4, unit: "TRK-219", make: "Kenworth", model: "T680", year: 2023, plate: "TX-40J-71", type: "Commercial truck", status: "In service", driver: "Sophia Grant", mileage: 68942, nextService: "2025-03-09" },
  { id: 5, unit: "DLV-076", make: "Hino", model: "L7", year: 2021, plate: "NY-55D-02", type: "Delivery truck", status: "Out of service", driver: "Unassigned", mileage: 154377, nextService: "2025-02-25" },
  { id: 6, unit: "TRK-231", make: "Peterbilt", model: "579", year: 2024, plate: "AZ-62F-93", type: "Heavy-duty truck", status: "Active", driver: "James Walker", mileage: 22184, nextService: "2025-05-12" },
];

const navByRole: Record<Role, { label: string; icon: string }[]> = {
  "Fleet Manager": [
    { label: "Overview", icon: "grid" },
    { label: "Vehicles", icon: "truck" },
    { label: "Drivers", icon: "users" },
    { label: "Maintenance", icon: "wrench" },
    { label: "Fuel & costs", icon: "fuel" },
    { label: "Reports", icon: "chart" },
  ],
  Driver: [
    { label: "My day", icon: "grid" },
    { label: "My vehicle", icon: "truck" },
    { label: "Inspections", icon: "clipboard" },
    { label: "Fuel log", icon: "fuel" },
    { label: "Service requests", icon: "wrench" },
  ],
  "Maintenance Officer": [
    { label: "Workshop", icon: "grid" },
    { label: "Work orders", icon: "clipboard" },
    { label: "Service schedule", icon: "calendar" },
    { label: "Vehicle health", icon: "pulse" },
    { label: "Parts inventory", icon: "box" },
  ],
};

const paths: Record<string, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  truck: <><path d="M10 17h4V5H2v12h3"/><path d="M14 9h4l4 4v4h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="17.5" r="2.5"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
  wrench: <path d="M14.7 6.3a4 4 0 0 0-5-5l2.1 2.1-2.4 2.4-2.1-2.1a4 4 0 0 0 5 5l-7.8 7.8a2.1 2.1 0 0 0 3 3l7.8-7.8a4 4 0 0 0 5-5l-2.1 2.1-2.4-2.4 2.1-2.1Z"/>,
  fuel: <><path d="M3 22V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v17"/><path d="M2 22h14M6 7h5v5H6zM14 8h2l3 3v7a2 2 0 0 0 4 0V9l-2-2"/></>,
  chart: <><path d="M3 3v18h18"/><path d="m7 16 4-5 4 3 5-8"/></>,
  clipboard: <><rect x="4" y="4" width="16" height="18" rx="2"/><path d="M9 4V2h6v2M8 11h8M8 15h6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></>,
  pulse: <><path d="M3 12h4l2-6 4 12 2-6h6"/></>,
  box: <><path d="m21 8-9 5-9-5 9-5 9 5Z"/><path d="m3 8 9 5 9-5v9l-9 5-9-5V8ZM12 13v9"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="M18 6 6 18M6 6l12 12"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6"/></>,
};

function Icon({ name, size = 18, className = "" }: { name: string; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function useStoredVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    try {
      const saved = window.localStorage.getItem("vumm-vehicles");
      return saved ? JSON.parse(saved) : initialVehicles;
    } catch { return initialVehicles; }
  });
  const [storageState, setStorageState] = useState<"saving" | "saved" | "unavailable">("saving");
  useEffect(() => {
    setStorageState("saving");
    try {
      window.localStorage.setItem("vumm-vehicles", JSON.stringify(vehicles));
      setStorageState("saved");
    } catch {
      setStorageState("unavailable");
    }
  }, [vehicles]);
  return [vehicles, setVehicles, storageState] as const;
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><span/><span/><span/></div>
      <div className={light ? "text-white" : "text-slate-950"}>
        <div className="brand-name">VEHICLE UTILIZATION</div>
        <div className="brand-sub">AND MAINTENANCE MANAGEMENT</div>
      </div>
    </div>
  );
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [role, setRole] = useState<Role>("Fleet Manager");
  const [email, setEmail] = useState(roleAccounts[role].email);
  const [password, setPassword] = useState(roleAccounts[role].password);
  const [showPassword, setShowPassword] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const chooseRole = (next: Role) => {
    setRole(next);
    setEmail(roleAccounts[next].email);
    setPassword(roleAccounts[next].password);
  };
  const submit = (e: FormEvent) => { e.preventDefault(); onLogin(role); };
  return (
    <main className="login-shell">
      <section className="login-story">
        <div className="story-overlay"/>
        <div className="story-content">
          <Logo light />
          <div className="story-copy">
            <span className="eyebrow light">Fleet intelligence, refined</span>
            <h1>Every vehicle.<br/>Every mile.<br/><em>Fully in command.</em></h1>
            <p>One operational view for safer vehicles, smarter utilization, and maintenance that stays ahead.</p>
          </div>
          <div className="story-stats">
            <div><strong>98.4%</strong><span>Fleet availability</span></div>
            <div><strong>−18%</strong><span>Service downtime</span></div>
            <div><strong>24/7</strong><span>Operational visibility</span></div>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-logo"><Logo /></div>
          <span className="eyebrow">Secure workspace</span>
          <h2>Welcome back</h2>
          <p className="muted">Select a demo workspace to continue.</p>
          <div className="role-tabs" role="tablist">
            {(Object.keys(roleAccounts) as Role[]).map((item) => (
              <button key={item} role="tab" aria-selected={role === item} className={role === item ? "active" : ""} onClick={() => chooseRole(item)}>
                {item === "Maintenance Officer" ? "Maintenance" : item}
              </button>
            ))}
          </div>
          <div className="role-note">
            <div className="avatar small">{roleAccounts[role].name.split(" ").map(n => n[0]).join("")}</div>
            <div><strong>{roleAccounts[role].name}</strong><span>{roleAccounts[role].subtitle}</span></div>
          </div>
          <form onSubmit={submit} className="login-form">
            <label>Work email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <label>Password<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required/><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide" : "Show"}</button></div></label>
            <div className="form-meta"><label className="check-row"><input type="checkbox" defaultChecked/> Keep me signed in</label><button type="button" onClick={() => setHelpOpen(true)}>Need help?</button></div>
            <button className="primary-btn login-btn" type="submit">Enter workspace <Icon name="chevron" size={17}/></button>
          </form>
          <p className="security-note">Protected operational access · Demo environment</p>
        </div>
      </section>
      {helpOpen && <div className="overlay modal-overlay" onMouseDown={() => setHelpOpen(false)}><div className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-icon help-icon">?</div><h2>Demo access help</h2><p>Select any role tab to load its access details automatically, then choose Enter workspace.</p><div><button className="primary-btn" onClick={() => setHelpOpen(false)}>Got it</button></div></div></div>}
    </main>
  );
}

function Status({ value }: { value: VehicleStatus | "Open" | "Scheduled" | "Critical" | "Completed" }) {
  return <span className={`status status-${value.toLowerCase().replaceAll(" ", "-")}`}><i/>{value}</span>;
}

function Metric({ label, value, detail, trend, icon }: { label: string; value: string; detail: string; trend?: string; icon: string }) {
  return <div className="metric-card"><div className="metric-head"><span>{label}</span><div className="metric-icon"><Icon name={icon}/></div></div><strong>{value}</strong><div className="metric-foot">{trend && <b>{trend}</b>} {detail}</div></div>;
}

function UtilizationChart() {
  return (
    <div className="chart-wrap">
      <div className="y-axis"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0</span></div>
      <svg viewBox="0 0 700 220" preserveAspectRatio="none" aria-label="Weekly utilization chart">
        <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#174b44" stopOpacity=".22"/><stop offset="1" stopColor="#174b44" stopOpacity="0"/></linearGradient></defs>
        <g className="gridlines"><path d="M0 10H700M0 60H700M0 110H700M0 160H700M0 210H700"/></g>
        <path className="area" d="M0 170 C60 155 65 85 125 96 S210 140 270 80 S370 38 430 65 S520 125 575 72 S650 48 700 35 V220H0Z"/>
        <path className="line" d="M0 170 C60 155 65 85 125 96 S210 140 270 80 S370 38 430 65 S520 125 575 72 S650 48 700 35"/>
        {[["0","170"],["125","96"],["270","80"],["430","65"],["575","72"],["700","35"]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="4"/>)}
      </svg>
      <div className="x-axis"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
    </div>
  );
}

function ManagerOverview({ vehicles, goVehicles, createVehicle, openSection }: { vehicles: Vehicle[]; goVehicles: () => void; createVehicle: () => void; openSection: (section: string) => void }) {
  return <>
    <div className="page-intro"><div><span className="eyebrow">Tuesday, February 25</span><h1>Good morning, Olivia.</h1><p>Your fleet is operating smoothly. Three items need your attention today.</p></div><button className="primary-btn" onClick={createVehicle}><Icon name="plus"/> Add vehicle</button></div>
    <div className="metrics-grid">
      <Metric label="Fleet utilization" value="86.2%" detail="from last month" trend="+4.8%" icon="chart"/>
      <Metric label="Vehicles active" value={`${vehicles.filter(v => v.status === "Active").length} / ${vehicles.length}`} detail="ready or in transit" icon="truck"/>
      <Metric label="Maintenance due" value="3" detail="within 14 days" trend="Action" icon="wrench"/>
      <Metric label="Monthly fuel cost" value="$42.8k" detail="under target" trend="−6.2%" icon="fuel"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-head"><div><h3>Fleet utilization</h3><p>Active hours across all fleet units</p></div><select><option>Last 7 days</option><option>Last 30 days</option></select></div><UtilizationChart/><div className="chart-summary"><span><i className="green-dot"/>Utilized <b>86.2%</b></span><span><i className="pale-dot"/>Idle <b>13.8%</b></span><strong>+7.4% <small>vs prior period</small></strong></div></section>
      <section className="panel attention"><div className="panel-head"><div><h3>Needs attention</h3><p>Priority operational items</p></div><button onClick={() => openSection("Maintenance")}>View all</button></div>
        <div className="attention-list">
          <div><span className="alert-icon critical">!</span><div><strong>Brake inspection overdue</strong><span>TRK-187 · 2 days overdue</span></div><Icon name="chevron"/></div>
          <div><span className="alert-icon warning"><Icon name="wrench" size={15}/></span><div><strong>Service interval approaching</strong><span>TRK-219 · Due in 410 mi</span></div><Icon name="chevron"/></div>
          <div><span className="alert-icon info"><Icon name="fuel" size={15}/></span><div><strong>Fuel variance detected</strong><span>DLV-092 · 12% above baseline</span></div><Icon name="chevron"/></div>
        </div>
      </section>
    </div>
    <section className="panel table-panel"><div className="panel-head"><div><h3>Fleet status</h3><p>Live overview of active commercial units</p></div><button onClick={goVehicles}>View fleet <Icon name="chevron" size={15}/></button></div><VehicleTable vehicles={vehicles.slice(0, 4)} compact/></section>
  </>;
}

function VehicleTable({ vehicles, onEdit, onDelete, compact = false }: { vehicles: Vehicle[]; onEdit?: (v: Vehicle) => void; onDelete?: (v: Vehicle) => void; compact?: boolean }) {
  return <div className="table-scroll"><table><thead><tr><th>Vehicle</th><th>Type</th><th>Driver</th><th>Status</th><th>Mileage</th><th>Next service</th>{!compact && <th/>}</tr></thead><tbody>{vehicles.map(v => <tr key={v.id}><td><div className="vehicle-cell"><div className="truck-thumb"><Icon name="truck"/></div><div><strong>{v.unit}</strong><span>{v.year} {v.make} {v.model}</span></div></div></td><td>{v.type}</td><td>{v.driver}</td><td><Status value={v.status}/></td><td>{v.mileage.toLocaleString()} mi</td><td>{new Date(`${v.nextService}T12:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>{!compact && <td><div className="row-actions"><button aria-label="Edit vehicle" onClick={() => onEdit?.(v)}><Icon name="edit" size={16}/></button><button aria-label="Delete vehicle" onClick={() => onDelete?.(v)}><Icon name="trash" size={16}/></button></div></td>}</tr>)}</tbody></table>{vehicles.length === 0 && <div className="empty"><Icon name="search" size={28}/><strong>No vehicles found</strong><span>Try changing your search or filters.</span></div>}</div>;
}

const blankVehicle: Omit<Vehicle, "id"> = { unit: "", make: "", model: "", year: 2025, plate: "", type: "Heavy-duty truck", status: "Active", driver: "Unassigned", mileage: 0, nextService: "2025-04-01" };

function VehicleDrawer({ vehicle, onClose, onSave }: { vehicle: Vehicle | null | undefined; onClose: () => void; onSave: (v: Vehicle) => void }) {
  const [form, setForm] = useState<Omit<Vehicle, "id">>(vehicle ? vehicle : blankVehicle);
  const set = (key: keyof Omit<Vehicle, "id">, value: string | number) => setForm(prev => ({ ...prev, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); onSave({ ...form, id: vehicle?.id ?? Date.now() }); };
  return <div className="overlay" onMouseDown={onClose}><aside className="drawer" onMouseDown={e => e.stopPropagation()}>
    <div className="drawer-head"><div><span className="eyebrow">{vehicle ? "Update fleet record" : "New fleet record"}</span><h2>{vehicle ? `Edit ${vehicle.unit}` : "Add vehicle"}</h2><p>Keep your fleet inventory accurate and current.</p></div><button className="icon-btn" onClick={onClose}><Icon name="close"/></button></div>
    <form className="drawer-form" onSubmit={submit}>
      <div className="form-section"><h3>Vehicle identity</h3><div className="form-grid"><label>Unit number<input required placeholder="e.g. TRK-245" value={form.unit} onChange={e => set("unit", e.target.value.toUpperCase())}/></label><label>License plate<input required placeholder="TX-00A-00" value={form.plate} onChange={e => set("plate", e.target.value.toUpperCase())}/></label><label>Manufacturer<input required placeholder="Freightliner" value={form.make} onChange={e => set("make", e.target.value)}/></label><label>Model<input required placeholder="Cascadia" value={form.model} onChange={e => set("model", e.target.value)}/></label><label>Model year<input required type="number" min="2000" max="2026" value={form.year} onChange={e => set("year", Number(e.target.value))}/></label><label>Vehicle class<select value={form.type} onChange={e => set("type", e.target.value)}><option>Heavy-duty truck</option><option>Commercial truck</option><option>Delivery truck</option></select></label></div></div>
      <div className="form-section"><h3>Operations</h3><div className="form-grid"><label>Current status<select value={form.status} onChange={e => set("status", e.target.value)}><option>Active</option><option>In service</option><option>Maintenance</option><option>Out of service</option></select></label><label>Assigned driver<select value={form.driver} onChange={e => set("driver", e.target.value)}><option>Unassigned</option><option>Marcus Reed</option><option>Amelia Hart</option><option>Noah Ellis</option><option>Sophia Grant</option><option>James Walker</option></select></label><label>Current mileage<input required type="number" min="0" value={form.mileage} onChange={e => set("mileage", Number(e.target.value))}/></label><label>Next service date<input required type="date" value={form.nextService} onChange={e => set("nextService", e.target.value)}/></label></div></div>
      <div className="drawer-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button type="submit" className="primary-btn"><Icon name="check"/> {vehicle ? "Save changes" : "Add to fleet"}</button></div>
    </form>
  </aside></div>;
}

function VehiclesPage({ vehicles, setVehicles, startCreate }: { vehicles: Vehicle[]; setVehicles: (v: Vehicle[]) => void; startCreate?: number }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [drawer, setDrawer] = useState<Vehicle | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);
  const [toast, setToast] = useState("");
  useEffect(() => { if (startCreate) setDrawer(null); }, [startCreate]);
  const filtered = useMemo(() => vehicles.filter(v => {
    const haystack = `${v.unit} ${v.make} ${v.model} ${v.driver} ${v.plate}`.toLowerCase();
    return haystack.includes(search.toLowerCase()) && (status === "All statuses" || v.status === status);
  }), [vehicles, search, status]);
  const save = (vehicle: Vehicle) => {
    const exists = vehicles.some(v => v.id === vehicle.id);
    setVehicles(exists ? vehicles.map(v => v.id === vehicle.id ? vehicle : v) : [vehicle, ...vehicles]);
    setDrawer(undefined);
    setToast(exists ? "Vehicle record updated" : "Vehicle added to fleet");
    window.setTimeout(() => setToast(""), 2800);
  };
  const remove = () => { if (!deleting) return; setVehicles(vehicles.filter(v => v.id !== deleting.id)); setDeleting(null); setToast("Vehicle removed from fleet"); window.setTimeout(() => setToast(""), 2800); };
  return <>
    <div className="page-intro"><div><span className="eyebrow">Fleet inventory</span><h1>Vehicles</h1><p>Manage assignments, service readiness, and utilization across {vehicles.length} fleet units.</p></div><button className="primary-btn" onClick={() => setDrawer(null)}><Icon name="plus"/> Add vehicle</button></div>
    <div className="fleet-summary"><div><span>Active fleet</span><strong>{vehicles.filter(v => v.status === "Active").length}</strong></div><div><span>In service</span><strong>{vehicles.filter(v => v.status === "In service").length}</strong></div><div><span>Maintenance</span><strong>{vehicles.filter(v => v.status === "Maintenance").length}</strong></div><div><span>Average mileage</span><strong>{Math.round(vehicles.reduce((a,v) => a + v.mileage, 0) / vehicles.length).toLocaleString()} mi</strong></div></div>
    <section className="panel table-panel fleet-table">
      <div className="toolbar"><div className="search-box"><Icon name="search"/><input aria-label="Search vehicles" placeholder="Search unit, model, driver, or plate..." value={search} onChange={e => setSearch(e.target.value)}/></div><select value={status} onChange={e => setStatus(e.target.value)}><option>All statuses</option><option>Active</option><option>In service</option><option>Maintenance</option><option>Out of service</option></select><button className="secondary-btn">More filters</button></div>
      <div className="result-count">{filtered.length} vehicle{filtered.length === 1 ? "" : "s"} <span>· Updated moments ago</span></div>
      <VehicleTable vehicles={filtered} onEdit={setDrawer} onDelete={setDeleting}/>
    </section>
    {drawer !== undefined && <VehicleDrawer vehicle={drawer} onClose={() => setDrawer(undefined)} onSave={save}/>}
    {deleting && <div className="overlay modal-overlay" onMouseDown={() => setDeleting(null)}><div className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-icon"><Icon name="trash"/></div><h2>Remove {deleting.unit}?</h2><p>This vehicle will be removed from your active fleet inventory. This action cannot be undone.</p><div><button className="secondary-btn" onClick={() => setDeleting(null)}>Cancel</button><button className="danger-btn" onClick={remove}>Remove vehicle</button></div></div></div>}
    {toast && <div className="toast"><span><Icon name="check" size={15}/></span>{toast}</div>}
  </>;
}

function DriverDashboard() {
  const [inspection, setInspection] = useState(false);
  const [toast, setToast] = useState("");
  const [routeOpen, setRouteOpen] = useState(false);
  const complete = () => { setInspection(false); setToast("Inspection submitted successfully"); window.setTimeout(() => setToast(""), 2800); };
  return <>
    <div className="page-intro"><div><span className="eyebrow">Tuesday, February 25 · 07:42 AM</span><h1>Ready for the road, Marcus?</h1><p>Your assigned unit is ready. Complete your pre-trip check before departure.</p></div><button className="primary-btn" onClick={() => setInspection(true)}><Icon name="clipboard"/> Start inspection</button></div>
    <div className="driver-hero">
      <div className="driver-truck"><div className="truck-illustration"><Icon name="truck" size={86}/></div><div><span className="eyebrow light">Assigned vehicle</span><h2>TRK-204</h2><p>2023 Freightliner Cascadia · TX-84K-29</p><Status value="Active"/></div></div>
      <div className="trip-data"><div><span>Current mileage</span><strong>84,291 <small>mi</small></strong></div><div><span>Fuel level</span><strong>78<small>%</small></strong><div className="fuel-level"><i/></div></div><div><span>Next service</span><strong>1,240 <small>mi</small></strong></div></div>
    </div>
    <div className="metrics-grid three"><Metric label="Drive time today" value="00:00" detail="8h 00m available" icon="chart"/><Metric label="Current assignment" value="DAL → AUS" detail="Departure at 08:15" icon="truck"/><Metric label="Safety score" value="96 / 100" detail="Top 8% of drivers" trend="+2" icon="pulse"/></div>
    <div className="dashboard-grid">
      <section className="panel route-card"><div className="panel-head"><div><h3>Today’s route</h3><p>Assignment #A-2948</p></div><Status value="Scheduled"/></div><div className="route"><div><i/><span>08:15</span><div><strong>Dallas Distribution Center</strong><p>4200 Irving Blvd, Dallas, TX</p></div></div><div className="route-line"/><div><i/><span>11:45</span><div><strong>Austin Freight Terminal</strong><p>9101 Burleson Rd, Austin, TX</p></div></div></div><div className="route-footer"><span>196 miles</span><span>3h 14m estimated</span><button onClick={() => setRouteOpen(true)}>View route <Icon name="chevron" size={15}/></button></div></section>
      <section className="panel checklist"><div className="panel-head"><div><h3>Before you depart</h3><p>2 of 3 items ready</p></div><div className="progress-ring">67%</div></div><label><input type="checkbox" defaultChecked/><span><strong>Review route assignment</strong><small>Completed at 07:36</small></span></label><label><input type="checkbox" defaultChecked/><span><strong>Confirm load documentation</strong><small>Completed at 07:39</small></span></label><label><input type="checkbox" checked={false} readOnly/><span><strong>Complete pre-trip inspection</strong><small>Required before departure</small></span></label></section>
    </div>
    {inspection && <div className="overlay modal-overlay" onMouseDown={() => setInspection(false)}><div className="modal inspection-modal" onMouseDown={e => e.stopPropagation()}><span className="eyebrow">Pre-trip inspection · TRK-204</span><h2>Safety check</h2><p>Confirm each system is in safe operating condition.</p>{["Tires, wheels & rims","Brakes & air system","Lights & reflectors","Fluid levels","Mirrors & windshield"].map(x => <label className="inspection-row" key={x}><span>{x}</span><select><option>Pass</option><option>Issue found</option></select></label>)}<div><button className="secondary-btn" onClick={() => setInspection(false)}>Cancel</button><button className="primary-btn" onClick={complete}>Submit inspection</button></div></div></div>}
    {routeOpen && <div className="overlay modal-overlay" onMouseDown={() => setRouteOpen(false)}><div className="modal route-modal" onMouseDown={e => e.stopPropagation()}><span className="eyebrow">Assignment #A-2948</span><h2>Dallas to Austin</h2><div className="route-detail"><strong>196 miles</strong><span>Estimated drive: 3h 14m</span><span>Departure: 08:15 AM</span><span>Arrival: 11:45 AM</span></div><div><button className="primary-btn" onClick={() => setRouteOpen(false)}>Close route</button></div></div></div>}
    {toast && <div className="toast"><span><Icon name="check" size={15}/></span>{toast}</div>}
  </>;
}

function MaintenanceDashboard() {
  const orders = [
    { id: "WO-1048", unit: "TRK-187", task: "Brake system inspection", priority: "Critical", tech: "Ethan Cole", due: "Today" },
    { id: "WO-1051", unit: "TRK-219", task: "B-service & oil change", priority: "Scheduled", tech: "Luis Ramirez", due: "Mar 02" },
    { id: "WO-1053", unit: "DLV-076", task: "Transmission diagnostic", priority: "Open", tech: "Unassigned", due: "Mar 03" },
    { id: "WO-1056", unit: "TRK-204", task: "DOT annual inspection", priority: "Scheduled", tech: "Maya Chen", due: "Mar 06" },
  ];
  const [orderOpen, setOrderOpen] = useState(false);
  const [toast, setToast] = useState("");
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2800); };
  const create = (e: FormEvent) => { e.preventDefault(); setOrderOpen(false); setToast("Work order created and assigned"); window.setTimeout(() => setToast(""), 2800); };
  return <>
    <div className="page-intro"><div><span className="eyebrow">Workshop operations</span><h1>Good morning, Ethan.</h1><p>Four units are in the workshop. One critical order requires action.</p></div><button className="primary-btn" onClick={() => setOrderOpen(true)}><Icon name="plus"/> New work order</button></div>
    <div className="metrics-grid"><Metric label="Open work orders" value="12" detail="across 8 vehicles" icon="clipboard"/><Metric label="In the workshop" value="4" detail="2 completing today" icon="wrench"/><Metric label="Service compliance" value="94.8%" detail="this quarter" trend="+2.1%" icon="check"/><Metric label="Parts on alert" value="3" detail="below reorder point" trend="Review" icon="box"/></div>
    <div className="maintenance-grid">
      <section className="panel work-orders"><div className="panel-head"><div><h3>Priority work orders</h3><p>Sorted by urgency and due date</p></div><button onClick={() => notify("All active work orders are shown")}>View all</button></div>{orders.map(o => <div className="order-row" key={o.id}><div className={`priority-bar ${o.priority.toLowerCase()}`}/><div><span>{o.id} · {o.unit}</span><strong>{o.task}</strong></div><Status value={o.priority as "Critical" | "Scheduled" | "Open"}/><div><span>Technician</span><strong>{o.tech}</strong></div><div><span>Due</span><strong>{o.due}</strong></div><button aria-label={`Open ${o.id}`} onClick={() => notify(`${o.id} selected for review`)}><Icon name="chevron"/></button></div>)}</section>
      <section className="panel service-load"><div className="panel-head"><div><h3>Workshop capacity</h3><p>Today’s bay allocation</p></div><strong>4 / 6 bays</strong></div><div className="bay-visual">{[1,2,3,4,5,6].map((x) => <div className={x < 5 ? "occupied" : ""} key={x}><Icon name="truck"/><span>Bay {x}</span></div>)}</div><div className="capacity-legend"><span><i className="green-dot"/>In service</span><span><i className="pale-dot"/>Available</span></div></section>
    </div>
    <section className="panel schedule"><div className="panel-head"><div><h3>Upcoming service schedule</h3><p>Next seven days</p></div><button onClick={() => notify("Seven-day calendar view is active")}><Icon name="calendar"/> Calendar view</button></div><div className="schedule-days">{["TODAY|25","WED|26","THU|27","FRI|28","SAT|01","SUN|02","MON|03"].map((d,i) => { const [day,num]=d.split("|"); return <button className={i===0 ? "current" : ""} key={d} onClick={() => notify(`${day} ${num} selected`)}><span>{day}</span><strong>{num}</strong>{[0,2,3,6].includes(i) && <i/>}</button>})}</div></section>
    {orderOpen && <div className="overlay modal-overlay" onMouseDown={() => setOrderOpen(false)}><form className="modal order-modal" onSubmit={create} onMouseDown={e => e.stopPropagation()}><span className="eyebrow">Workshop intake</span><h2>Create work order</h2><p>Assign a vehicle and describe the required service.</p><label>Vehicle<select required><option>TRK-187 · Volvo VNL 860</option><option>TRK-219 · Kenworth T680</option><option>DLV-076 · Hino L7</option></select></label><label>Service type<select required><option>Preventive maintenance</option><option>Safety inspection</option><option>Mechanical repair</option><option>Diagnostic</option></select></label><label>Work description<textarea required placeholder="Describe the work required..."/></label><div><button type="button" className="secondary-btn" onClick={() => setOrderOpen(false)}>Cancel</button><button className="primary-btn" type="submit">Create work order</button></div></form></div>}
    {toast && <div className="toast"><span><Icon name="check" size={15}/></span>{toast}</div>}
  </>;
}

function PlaceholderPage({ title, role }: { title: string; role: Role }) {
  const data = title.includes("Driver") ? ["Marcus Reed","Amelia Hart","Noah Ellis","Sophia Grant"] : title.includes("Fuel") ? ["TRK-204 · 82.4 gal","TRK-219 · 74.8 gal","DLV-092 · 36.2 gal"] : ["TRK-187 · Brake inspection","TRK-219 · B-service","DLV-076 · Transmission"];
  const [message, setMessage] = useState("");
  const show = (text: string) => { setMessage(text); window.setTimeout(() => setMessage(""), 2500); };
  return <><div className="page-intro"><div><span className="eyebrow">{role} workspace</span><h1>{title}</h1><p>Review and manage your current operational records.</p></div><button className="primary-btn" onClick={() => show(`New ${title.toLowerCase()} record started`)}><Icon name="plus"/> Add record</button></div><section className="panel generic-list"><div className="toolbar"><div className="search-box"><Icon name="search"/><input placeholder={`Search ${title.toLowerCase()}...`}/></div><select><option>All records</option><option>Active</option><option>Completed</option></select></div>{data.map((x,i) => <div className="generic-row" key={x}><div className="metric-icon"><Icon name={i % 2 ? "clipboard" : "truck"}/></div><div><strong>{x}</strong><span>Updated {i + 1} hour{i ? "s" : ""} ago · Operational record</span></div><Status value={i === 2 ? "Scheduled" : "Open"}/><button className="secondary-btn" onClick={() => show(`${x} opened`)}>View details</button></div>)}</section>{message && <div className="toast"><span><Icon name="check" size={15}/></span>{message}</div>}</>;
}

function AppShell({ role, onLogout }: { role: Role; onLogout: () => void }) {
  const [vehicles, setVehicles, storageState] = useStoredVehicles();
  const [active, setActive] = useState(navByRole[role][0].label);
  const [mobileNav, setMobileNav] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [createSignal, setCreateSignal] = useState(0);
  const [shellToast, setShellToast] = useState("");
  const account = roleAccounts[role];
  const initials = account.name.split(" ").map(n => n[0]).join("");
  const selectPage = (label: string) => { setActive(label); setMobileNav(false); };
  const content = () => {
    if (role === "Fleet Manager" && active === "Overview") return <ManagerOverview vehicles={vehicles} goVehicles={() => setActive("Vehicles")} createVehicle={() => { setCreateSignal(Date.now()); setActive("Vehicles"); }} openSection={setActive}/>;
    if (role === "Fleet Manager" && active === "Vehicles") return <VehiclesPage vehicles={vehicles} setVehicles={setVehicles} startCreate={createSignal}/>;
    if (role === "Driver" && active === "My day") return <DriverDashboard/>;
    if (role === "Maintenance Officer" && active === "Workshop") return <MaintenanceDashboard/>;
    return <PlaceholderPage title={active} role={role}/>;
  };
  return <div className="app-shell">
    {mobileNav && <div className="nav-scrim" onClick={() => setMobileNav(false)}/>}
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <Logo light/>
      <div className="workspace-label">Workspace</div>
      <nav>{navByRole[role].map(item => <button key={item.label} className={active === item.label ? "active" : ""} onClick={() => selectPage(item.label)}><Icon name={item.icon}/><span>{item.label}</span>{active === item.label && <i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="support-card"><span>Fleet support</span><strong>Need assistance?</strong><button onClick={() => { setShellToast("Operations support notified"); window.setTimeout(() => setShellToast(""), 2500); }}>Contact operations</button></div><button className="user-card" onClick={onLogout}><div className="avatar">{initials}</div><div><strong>{account.name}</strong><span>{role}</span></div><Icon name="logout" size={17}/></button></div>
    </aside>
    <div className="main-wrap">
      <header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Icon name="menu"/></button><div className="breadcrumb"><span>{role}</span><Icon name="chevron" size={13}/><strong>{active}</strong></div></div><div className="top-actions"><div className={`save-state ${storageState}`} title={storageState === "saved" ? "Demo changes are saved on this device" : "Save status"}><Icon name={storageState === "saved" ? "check" : "pulse"} size={13}/><span>{storageState === "saved" ? "Saved on this device" : storageState === "saving" ? "Saving…" : "Saving unavailable"}</span></div><button className="quick-search" onClick={() => { setShellToast("Use the search field inside each workspace section"); window.setTimeout(() => setShellToast(""), 2500); }}><Icon name="search"/><span>Search workspace</span><kbd>⌘ K</kbd></button><div className="notification-wrap"><button className="icon-btn bell" onClick={() => setNotifications(!notifications)}><Icon name="bell"/><i/></button>{notifications && <div className="notifications"><div><strong>Notifications</strong><button onClick={() => setNotifications(false)}>Mark all read</button></div><article><span className="alert-icon critical">!</span><p><strong>Service overdue</strong><small>TRK-187 requires immediate review.</small></p></article><article><span className="alert-icon info"><Icon name="check" size={14}/></span><p><strong>Inspection completed</strong><small>DLV-092 passed all checks.</small></p></article></div>}</div><div className="top-profile"><div className="avatar">{initials}</div><div><strong>{account.name}</strong><span>{role}</span></div></div></div></header>
      <main className="content">{content()}</main>
      {shellToast && <div className="toast"><span><Icon name="check" size={15}/></span>{shellToast}</div>}
    </div>
  </div>;
}

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  return role ? <AppShell role={role} onLogout={() => setRole(null)}/> : <Login onLogin={setRole}/>;
}
