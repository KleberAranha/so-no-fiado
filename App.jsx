import { useState, useEffect } from "react";

// ─── Mock Database ────────────────────────────────────────────────────────────
const INITIAL_USERS = [
  {
    id: "1",
    name: "João Padaria",
    email: "joao@padaria.com",
    password: "123456",
    pix: "joao@padaria.com",
    pixType: "email",
    securityPin: "1111",
    phone: "11999990001",
  },
  {
    id: "2",
    name: "Maria Silva",
    email: "maria@gmail.com",
    password: "123456",
    pix: "maria@gmail.com",
    pixType: "email",
    securityPin: "1234",
    phone: "11999990002",
  },
  {
    id: "3",
    name: "Carlos Souza",
    email: "carlos@gmail.com",
    password: "123456",
    pix: "11999998888",
    pixType: "telefone",
    securityPin: "5678",
    phone: "11999998888",
  },
];

const INITIAL_DEBTS = [
  {
    id: "d1",
    clientId: "2",
    merchantId: "1",
    merchantName: "João Padaria",
    merchantPix: "joao@padaria.com",
    merchantPixType: "email",
    amount: 45.5,
    description: "Pão e café",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    interestRate: 0,
    plan: "3dias",
    status: "pendente",
    createdAt: new Date().toISOString(),
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const PLANS = {
  "3dias": { label: "3 dias", days: 3, interest: 0, tag: "Sem juros" },
  "7dias": { label: "7 dias", days: 7, interest: 5, tag: "5% de juros" },
  "15dias": { label: "15 dias", days: 15, interest: 7, tag: "7% de juros" },
  "30dias": { label: "30 dias", days: 30, interest: 10, tag: "10% de juros" },
};

const calcTotal = (amount, interest) => amount * (1 + interest / 100);

const fmt = (n) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const daysLeft = (iso) => {
  const diff = new Date(iso) - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icon = {
  store: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 20, height: 20 }}>
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 20, height: 20 }}>
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  pix: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  plus: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 20, height: 20 }}>
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  logout: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  key: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 20, height: 20 }}>
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
};

// ─── Styles (Light Theme) ─────────────────────────────────────────────────────
const S = {
  app: {
    minHeight: "100vh",
    background: "#e8edf5",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    fontFamily: "'Sora', 'Segoe UI', sans-serif",
    padding: "0",
  },
  phone: {
    width: "100%",
    maxWidth: 420,
    minHeight: "100vh",
    background: "#f4f6fb",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
  },
  // Header
  header: {
    background: "#ffffff",
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #e2e7f0",
    minHeight: 60,
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: "#1a1f36",
    letterSpacing: 0.3,
  },
  iconBtn: {
    background: "none",
    border: "none",
    color: "#7b88a8",
    cursor: "pointer",
    padding: 4,
    display: "flex",
    alignItems: "center",
    borderRadius: 8,
  },
  // Screen
  screen: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  // Cards
  card: {
    background: "#ffffff",
    borderRadius: 16,
    padding: "18px 20px",
    border: "1px solid #e2e7f0",
    boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  },
  cardAccent: {
    background: "linear-gradient(135deg, #4f6ef7 0%, #7c3aed 100%)",
    borderRadius: 16,
    padding: "20px",
    border: "none",
    boxShadow: "0 4px 16px rgba(79,110,247,0.25)",
  },
  // Logo screen
  logoBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    gap: 8,
    padding: "60px 32px 32px",
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 20,
    background: "linear-gradient(135deg, #4f6ef7, #a855f7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 32,
    marginBottom: 8,
    boxShadow: "0 8px 24px rgba(79,110,247,0.3)",
  },
  appName: {
    fontSize: 28,
    fontWeight: 800,
    color: "#1a1f36",
    letterSpacing: -0.5,
  },
  appTagline: {
    fontSize: 13,
    color: "#7b88a8",
    marginBottom: 32,
  },
  // Input
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: "#7b88a8",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
    display: "block",
  },
  input: {
    width: "100%",
    background: "#f4f6fb",
    border: "1.5px solid #e2e7f0",
    borderRadius: 10,
    padding: "12px 14px",
    color: "#1a1f36",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  // Buttons
  btnPrimary: {
    width: "100%",
    background: "linear-gradient(135deg, #4f6ef7, #7c3aed)",
    border: "none",
    borderRadius: 12,
    padding: "14px",
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: 0.3,
    boxShadow: "0 4px 16px rgba(79,110,247,0.3)",
  },
  btnSecondary: {
    width: "100%",
    background: "#f0f2f8",
    border: "1.5px solid #e2e7f0",
    borderRadius: 12,
    padding: "13px",
    color: "#4f5b7c",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnGreen: {
    background: "linear-gradient(135deg, #22c55e, #16a34a)",
    border: "none",
    borderRadius: 10,
    padding: "11px 16px",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
    boxShadow: "0 3px 10px rgba(34,197,94,0.25)",
  },
  // Role buttons
  roleBtn: (active) => ({
    flex: 1,
    padding: "28px 16px",
    borderRadius: 16,
    border: active ? "2px solid #4f6ef7" : "1.5px solid #e2e7f0",
    background: active ? "rgba(79,110,247,0.08)" : "#ffffff",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    transition: "all 0.2s",
    color: active ? "#4f6ef7" : "#7b88a8",
    boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  }),
  roleLabel: (active) => ({
    fontSize: 14,
    fontWeight: 700,
    color: active ? "#4f6ef7" : "#7b88a8",
  }),
  // Plan selector
  planBtn: (active) => ({
    flex: 1,
    padding: "12px 8px",
    borderRadius: 10,
    border: active ? "2px solid #4f6ef7" : "1.5px solid #e2e7f0",
    background: active ? "rgba(79,110,247,0.08)" : "#f4f6fb",
    cursor: "pointer",
    textAlign: "center",
    transition: "all 0.15s",
  }),
  // Debt card
  debtCard: (overdue) => ({
    background: "#ffffff",
    borderRadius: 14,
    padding: "16px",
    border: overdue ? "1.5px solid #f87171" : "1.5px solid #e2e7f0",
    boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  }),
  // Tags
  tagGreen: {
    background: "rgba(34,197,94,0.12)",
    color: "#16a34a",
    borderRadius: 6,
    padding: "3px 8px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.3,
  },
  tagYellow: {
    background: "rgba(234,179,8,0.12)",
    color: "#b45309",
    borderRadius: 6,
    padding: "3px 8px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.3,
  },
  tagRed: {
    background: "rgba(239,68,68,0.12)",
    color: "#dc2626",
    borderRadius: 6,
    padding: "3px 8px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.3,
  },
  // PIN pad
  pinCircle: (filled) => ({
    width: 14,
    height: 14,
    borderRadius: "50%",
    background: filled ? "#4f6ef7" : "#e2e7f0",
    transition: "background 0.15s",
  }),
  pinKey: {
    background: "#f4f6fb",
    border: "1px solid #e2e7f0",
    borderRadius: 12,
    width: 70,
    height: 56,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
    fontWeight: 600,
    color: "#1a1f36",
    cursor: "pointer",
    userSelect: "none",
    transition: "background 0.1s",
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  },
  // Modal
  modalBg: {
    position: "fixed",
    inset: 0,
    background: "rgba(30,40,80,0.35)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    background: "#ffffff",
    borderRadius: "24px 24px 0 0",
    padding: "28px 24px 40px",
    width: "100%",
    maxWidth: 420,
    border: "1px solid #e2e7f0",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    boxShadow: "0 -4px 24px rgba(0,0,0,0.1)",
  },
  divider: {
    height: 1,
    background: "#e2e7f0",
    margin: "4px 0",
  },
  errorBox: {
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#dc2626",
    fontSize: 13,
    fontWeight: 500,
  },
  successBox: {
    background: "rgba(34,197,94,0.08)",
    border: "1px solid rgba(34,197,94,0.25)",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#16a34a",
    fontSize: 13,
    fontWeight: 500,
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function PinPad({ value, onChange, length = 4 }) {
  const handleKey = (k) => {
    if (k === "del") onChange(value.slice(0, -1));
    else if (value.length < length) onChange(value + k);
  };
  const keys = ["1","2","3","4","5","6","7","8","9","","0","del"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ display: "flex", gap: 12 }}>
        {Array.from({ length }).map((_, i) => (
          <div key={i} style={S.pinCircle(i < value.length)} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
        {keys.map((k, i) => (
          <button
            key={i}
            style={{ ...S.pinKey, opacity: k === "" ? 0 : 1, pointerEvents: k === "" ? "none" : "auto" }}
            onClick={() => k && handleKey(k)}
          >
            {k === "del" ? "⌫" : k}
          </button>
        ))}
      </div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1f36" }}>{title}</span>
          <button style={{ ...S.iconBtn, fontSize: 20, color: "#8b8fa8" }} onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [users] = useState(() => JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS)));

  const handle = () => {
    const u = users.find((x) => x.email === email && x.password === password);
    if (!u) { setError("Email ou senha incorretos."); return; }
    setError("");
    onLogin(u);
  };

  return (
    <>
      <div style={S.logoBox}>
        <div style={S.logoCircle}>🤝</div>
        <div style={S.appName}>Só no Fiado</div>
        <div style={S.appTagline}>Controle simples de crédito</div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={S.label}>Email</label>
            <input style={S.input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" type="email" />
          </div>
          <div>
            <label style={S.label}>Senha</label>
            <input style={S.input} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" type="password" />
          </div>
          {error && <div style={S.errorBox}>{error}</div>}
          <button style={S.btnPrimary} onClick={handle}>Entrar</button>
          <button style={S.btnSecondary} onClick={onRegister}>Criar conta</button>
        </div>
        <div style={{ fontSize: 11, color: "#c5cde0", marginTop: 8, textAlign: "center" }}>
          Teste: joao@padaria.com / 123456 (PIN: 1111) · maria@gmail.com / 123456 (PIN: 1234)
        </div>
      </div>
    </>
  );
}

function RegisterScreen({ onBack, onDone }) {
  const [step, setStep] = useState(1); // 1=dados, 2=pix, 3=pin
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", cpf: "", pix: "", pixType: "cpf" });
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const nextStep1 = () => {
    if (!form.name || !form.email || !form.password) { setError("Preencha todos os campos."); return; }
    if (form.password.length < 6) { setError("Senha deve ter pelo menos 6 caracteres."); return; }
    setError(""); setStep(2);
  };
  const nextStep2 = () => {
    if (!form.pix) { setError("Informe sua chave Pix."); return; }
    setError(""); setStep(3);
  };
  const finish = () => {
    if (pin.length < 4) { setError("Crie um PIN de 4 dígitos."); return; }
    const users = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
    if (users.find((u) => u.email === form.email)) { setError("Este email já está cadastrado."); return; }
    const newUser = { id: Date.now().toString(), ...form, securityPin: pin };
    users.push(newUser);
    localStorage.setItem("fiado_users", JSON.stringify(users));
    onDone(newUser);
  };

  return (
    <>
      <div style={S.header}>
        <button style={S.iconBtn} onClick={step === 1 ? onBack : () => setStep(s => s - 1)}>{Icon.back}</button>
        <span style={S.headerTitle}>Criar conta</span>
        <div style={{ display: "flex", gap: 6 }}>
          {[1,2,3].map(n => (
            <div key={n} style={{ width: 8, height: 8, borderRadius: "50%", background: step >= n ? "#4f6ef7" : "#2a2d3e", transition: "background 0.2s" }} />
          ))}
        </div>
      </div>
      <div style={S.screen}>
        {step === 1 && (
          <>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1f36" }}>Seus dados</div>
            <div style={{ fontSize: 13, color: "#8896b0" }}>Você poderá vender e comprar no fiado com a mesma conta.</div>
            <div>
              <label style={S.label}>Nome completo</label>
              <input style={S.input} value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="João da Silva" />
            </div>
            <div>
              <label style={S.label}>Email</label>
              <input style={S.input} value={form.email} onChange={(e) => upd("email", e.target.value)} placeholder="seu@email.com" type="email" />
            </div>
            <div>
              <label style={S.label}>Telefone (WhatsApp)</label>
              <input style={S.input} value={form.phone} onChange={(e) => upd("phone", e.target.value.replace(/\D/g,""))} placeholder="11999990000" type="tel" inputMode="numeric" />
            </div>
            <div>
              <label style={S.label}>CPF</label>
              <input style={S.input} value={form.cpf} onChange={(e) => {
                const nums = e.target.value.replace(/\D/g,"").slice(0,11);
                const fmt = nums.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, (_,a,b,c,d)=>`${a}.${b}.${c}${d?"-"+d:""}`);
                upd("cpf", fmt);
              }} placeholder="000.000.000-00" type="text" inputMode="numeric" />
            </div>
            <div>
              <label style={S.label}>Senha</label>
              <input style={S.input} value={form.password} onChange={(e) => upd("password", e.target.value)} placeholder="Mínimo 6 caracteres" type="password" />
            </div>
            {error && <div style={S.errorBox}>{error}</div>}
            <button style={S.btnPrimary} onClick={nextStep1}>Continuar</button>
          </>
        )}
        {step === 2 && (
          <>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1f36" }}>Sua chave Pix</div>
            <div style={{ fontSize: 13, color: "#8896b0" }}>
              Quem comprar fiado de você pagará via esta chave.
            </div>
            <div>
              <label style={S.label}>Tipo da chave</label>
              <select style={{ ...S.input, appearance: "none" }} value={form.pixType} onChange={(e) => upd("pixType", e.target.value)}>
                <option value="cpf">CPF</option>
                <option value="email">Email</option>
                <option value="telefone">Telefone</option>
                <option value="aleatoria">Chave aleatória</option>
              </select>
            </div>
            <div>
              <label style={S.label}>Chave Pix</label>
              <input style={S.input} value={form.pix} onChange={(e) => upd("pix", e.target.value)} placeholder="Sua chave Pix" />
            </div>
            {error && <div style={S.errorBox}>{error}</div>}
            <button style={S.btnPrimary} onClick={nextStep2}>Continuar</button>
          </>
        )}
        {step === 3 && (
          <>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1f36" }}>Crie seu PIN</div>
            <div style={{ fontSize: 13, color: "#8896b0" }}>
              Usado para confirmar suas compras no fiado de outros comerciantes.
            </div>
            <div style={{ ...S.card, alignItems: "center", display: "flex", flexDirection: "column", gap: 20 }}>
              {Icon.key}
              <PinPad value={pin} onChange={setPin} length={4} />
            </div>
            {error && <div style={S.errorBox}>{error}</div>}
            <button style={{ ...S.btnPrimary, opacity: pin.length < 4 ? 0.5 : 1 }} onClick={finish} disabled={pin.length < 4}>
              Criar conta
            </button>
          </>
        )}
      </div>
    </>
  );
}

function SummaryBtn({ label, value, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{ flex: 1, background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: "10px 14px", borderRadius: 0 }}
    >
      <div style={{ fontSize: 9, color: "#8896b0", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 9, color: "#c5cde0", marginTop: 2 }}>ver lista →</div>
    </button>
  );
}

function HomeScreen({ user, onLogout, onRole, onEditProfile, onFilter }) {
  const [summary, setSummary] = useState({ aReceber: 0, recebido: 0, vencidoM: 0, faltaPagar: 0, totalPago: 0, vencidoC: 0 });

  useEffect(() => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const now = Date.now();
    const vendas = all.filter(d => d.merchantId === user.id);
    const aReceber = vendas.filter(d => d.status !== "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    const recebido = vendas.filter(d => d.status === "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    const vencidoM = vendas.filter(d => d.status !== "pago" && new Date(d.dueDate) < now).reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    const dividas = all.filter(d => d.clientId === user.id);
    const faltaPagar = dividas.filter(d => d.status !== "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    const totalPago = dividas.filter(d => d.status === "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    const vencidoC = dividas.filter(d => d.status !== "pago" && new Date(d.dueDate) < now).reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
    setSummary({ aReceber, recebido, vencidoM, faltaPagar, totalPago, vencidoC });
  }, [user.id]);

  const divStyle = (last) => ({
    borderRight: last ? "none" : "1px solid #2a2d3e",
    display: "flex", alignItems: "stretch",
  });

  return (
    <>
      <div style={S.header}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 12, color: "#8896b0" }}>Olá,</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36" }}>{user.name.split(" ")[0]} 👋</span>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <button
            style={{ ...S.iconBtn, background: "rgba(79,110,247,0.12)", border: "1.5px solid rgba(79,110,247,0.25)", borderRadius: 10, padding: "6px 10px", color: "#4f6ef7", fontSize: 12, fontWeight: 700, gap: 5, display: "flex", alignItems: "center" }}
            onClick={onEditProfile}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 15, height: 15 }}>
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Editar perfil
          </button>
          <button style={S.iconBtn} onClick={onLogout}>{Icon.logout}</button>
        </div>
      </div>

      <div style={S.screen}>
        <div style={S.cardAccent}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Bem-vindo ao</div>
          <div style={{ fontSize: 33, fontWeight: 800, color: "#ffffff" }}>Só no Fiado 🤝</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>Crédito simples, rápido e confiável</div>
        </div>

        <div style={{ fontSize: 14, fontWeight: 600, color: "#8896b0" }}>O que você quer fazer?</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* ── Comerciante ── */}
          <div style={{ borderRadius: 16, overflow: "hidden", border: "1.5px solid #2a2d3e" }}>
            <button
              onClick={() => onRole("comerciante")}
              style={{ width: "100%", background: "#ffffff", borderBottom: "1px solid #2a2d3e", padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16, textAlign: "left" }}
            >
              <div style={{ width: 56, height: 56, borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg,#4f6ef7,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {user.logoImg ? <img src={user.logoImg} alt="logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 26 }}>🏪</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>Sou o Comerciante</div>
                <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>Lançar fiado para clientes</div>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18, flexShrink: 0 }}><polyline points="9 18 15 12 9 6"/></svg>
            </button>
            <div style={{ background: "#f0f3fa", display: "flex" }}>
              <div style={divStyle(false)}>
                <SummaryBtn label="A receber" value={fmt(summary.aReceber)} color={summary.aReceber > 0 ? "#4f6ef7" : "#3a3f5c"} onClick={() => onFilter("merchant", "aReceber")} />
              </div>
              <div style={divStyle(false)}>
                <SummaryBtn label="Recebido" value={fmt(summary.recebido)} color={summary.recebido > 0 ? "#22c55e" : "#3a3f5c"} onClick={() => onFilter("merchant", "recebido")} />
              </div>
              <div style={divStyle(true)}>
                <SummaryBtn label="Vencidos" value={fmt(summary.vencidoM)} color={summary.vencidoM > 0 ? "#ef4444" : "#3a3f5c"} onClick={() => onFilter("merchant", "vencido")} />
              </div>
            </div>
          </div>

          {/* ── Cliente ── */}
          <div style={{ borderRadius: 16, overflow: "hidden", border: "1.5px solid #2a2d3e" }}>
            <button
              onClick={() => onRole("cliente")}
              style={{ width: "100%", background: "#ffffff", borderBottom: "1px solid #2a2d3e", padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16, textAlign: "left" }}
            >
              <div style={{ width: 56, height: 56, borderRadius: 28, overflow: "hidden", background: "linear-gradient(135deg,#a855f7,#4f6ef7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {user.avatarImg ? <img src={user.avatarImg} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 26 }}>👤</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>Sou o Cliente</div>
                <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>Ver e pagar minhas dívidas</div>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18, flexShrink: 0 }}><polyline points="9 18 15 12 9 6"/></svg>
            </button>
            <div style={{ background: "#f0f3fa", display: "flex" }}>
              <div style={divStyle(false)}>
                <SummaryBtn label="Falta pagar" value={fmt(summary.faltaPagar)} color={summary.faltaPagar > 0 ? "#ef4444" : "#3a3f5c"} onClick={() => onFilter("client", "faltaPagar")} />
              </div>
              <div style={divStyle(false)}>
                <SummaryBtn label="Total pago" value={fmt(summary.totalPago)} color={summary.totalPago > 0 ? "#22c55e" : "#3a3f5c"} onClick={() => onFilter("client", "totalPago")} />
              </div>
              <div style={divStyle(true)}>
                <SummaryBtn label="Vencidos" value={fmt(summary.vencidoC)} color={summary.vencidoC > 0 ? "#ef4444" : "#3a3f5c"} onClick={() => onFilter("client", "vencido")} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function FilteredListScreen({ user, role, filter, onBack }) {
  const [items, setItems] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [pixModal, setPixModal] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const users = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
    setAllUsers(users);
    const now = Date.now();
    let list = [];
    if (role === "merchant") {
      list = all.filter(d => d.merchantId === user.id).map(d => ({ ...d, otherName: users.find(u => u.id === d.clientId)?.name || "Cliente" }));
      if (filter === "aReceber") list = list.filter(d => d.status !== "pago");
      if (filter === "recebido") list = list.filter(d => d.status === "pago");
      if (filter === "vencido") list = list.filter(d => d.status !== "pago" && new Date(d.dueDate) < now);
    } else {
      list = all.filter(d => d.clientId === user.id).map(d => ({ ...d, otherName: users.find(u => u.id === d.merchantId)?.name || "Comerciante" }));
      if (filter === "faltaPagar") list = list.filter(d => d.status !== "pago");
      if (filter === "totalPago") list = list.filter(d => d.status === "pago");
      if (filter === "vencido") list = list.filter(d => d.status !== "pago" && new Date(d.dueDate) < now);
    }
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setItems(list);
  }, [user.id, role, filter]);

  const titles = {
    aReceber: "A Receber", recebido: "Recebido", vencido: "Vencidos",
    faltaPagar: "Falta Pagar", totalPago: "Total Pago",
  };
  const total = items.reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });

  const markPaid = (id) => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const upd = all.map(d => d.id === id ? { ...d, status: "pago", paidAt: new Date().toISOString() } : d);
    localStorage.setItem("fiado_debts", JSON.stringify(upd));
    setItems(prev => prev.filter(d => d.id !== id));
    setPixModal(null);
  };

  const copyPix = (key) => {
    navigator.clipboard.writeText(key).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const accentColor = {
    aReceber: "#4f6ef7", recebido: "#22c55e", vencido: "#ef4444",
    faltaPagar: "#ef4444", totalPago: "#22c55e",
  }[filter] || "#f0f0f0";

  return (
    <>
      <div style={S.header}>
        <button style={S.iconBtn} onClick={onBack}>{Icon.back}</button>
        <span style={S.headerTitle}>{titles[filter]}</span>
        <div style={{ width: 28 }} />
      </div>
      <div style={S.screen}>
        {items.length > 0 && (
          <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
            <div style={{ fontSize: 12, color: "#7b88a8" }}>{titles[filter]}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: accentColor, marginTop: 4 }}>{fmt(total)}</div>
            <div style={{ fontSize: 12, color: "#8896b0", marginTop: 4 }}>{items.length} registro{items.length > 1 ? "s" : ""}</div>
          </div>
        )}
        {items.length === 0 && (
          <div style={{ ...S.card, textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36" }}>Nenhum registro</div>
            <div style={{ fontSize: 13, color: "#8896b0", marginTop: 4 }}>Nada encontrado nesta categoria</div>
          </div>
        )}
        {items.map(d => {
          const total = calcTotal(d.amount, d.interestRate);
          const overdue = d.status !== "pago" && daysLeft(d.dueDate) < 0;
          const days = d.status !== "pago" ? daysLeft(d.dueDate) : null;
          return (
            <div key={d.id} style={S.debtCard(overdue)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ flex: 1, marginRight: 8 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{d.otherName}</div>
                  <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>{d.description}</div>
                </div>
                {d.status === "pago"
                  ? <span style={S.tagGreen}>✓ Pago</span>
                  : overdue ? <span style={S.tagRed}>Vencido</span>
                  : days <= 2 ? <span style={S.tagYellow}>{days}d restantes</span>
                  : <span style={S.tagGreen}>{days}d restantes</span>
                }
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: "#8896b0", fontSize: 12 }}>{role === "merchant" ? "Cliente" : "Comerciante"}</span>
                <span style={{ color: "#4f5b7c", fontSize: 12 }}>{d.otherName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: "#8896b0", fontSize: 12 }}>Data</span>
                <span style={{ color: "#4f5b7c", fontSize: 12 }}>{fmtDate(d.createdAt)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ color: "#8896b0", fontSize: 12 }}>Prazo</span>
                <span style={{ color: "#4f5b7c", fontSize: 12 }}>{PLANS[d.plan]?.label || d.plan}</span>
              </div>
              {d.paidAt && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ color: "#8896b0", fontSize: 12 }}>Pago em</span>
                  <span style={{ color: "#22c55e", fontSize: 12 }}>{fmtDate(d.paidAt)}</span>
                </div>
              )}
              <div style={S.divider} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: d.status === "pago" ? "#22c55e" : "#1a1f36" }}>{fmt(total)}</span>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {role === "client" && d.status !== "pago" && (
                    <button style={S.btnGreen} onClick={() => setPixModal(d)}>{Icon.pix} Pagar via Pix</button>
                  )}
                  {role === "merchant" && d.status === "pago" && (() => {
                    const clientUser = allUsers.find(u => u.id === d.clientId);
                    const phone = clientUser?.phone;
                    if (!phone) return null;
                    const msg = encodeURIComponent(
                      `Olá ${d.otherName}! 🌟\n\nQuero te agradecer pelo pagamento do fiado em *${user.name}*.\n\n📋 *${d.description}*\n💰 Valor: *${fmt(total)}*\n\nSua confiança é muito importante para nós! Conte sempre conosco. 🙏❤️`
                    );
                    return (
                      <a
                        href={`https://wa.me/55${phone}?text=${msg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", border: "none", borderRadius: 10, padding: "9px 13px", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, textDecoration: "none", boxShadow: "0 3px 10px rgba(245,158,11,0.3)" }}
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15 }}>
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        Agradecer
                      </a>
                    );
                  })()}
                  {role === "merchant" && d.status !== "pago" && (() => {
                    const clientUser = allUsers.find(u => u.id === d.clientId);
                    const phone = clientUser?.phone;
                    if (!phone) return null;
                    const isOverdue = new Date(d.dueDate) < Date.now();
                    const daysOver = Math.abs(daysLeft(d.dueDate));
                    const daysRemaining = daysLeft(d.dueDate);
                    const msg = isOverdue
                      ? encodeURIComponent(
                          `Olá ${d.otherName}! 👋\n\nPassando para lembrar que você tem um fiado vencido há ${daysOver} dia${daysOver !== 1 ? "s" : ""} em *${user.name}*.\n\n📋 *${d.description}*\n💰 Valor: *${fmt(total)}*\n\nPor favor, entre em contato para regularizarmos. Obrigado! 🤝`
                        )
                      : encodeURIComponent(
                          `Olá ${d.otherName}! 😊\n\nPassando para te lembrar que você tem um fiado em *${user.name}* com vencimento em ${daysRemaining} dia${daysRemaining !== 1 ? "s" : ""}.\n\n📋 *${d.description}*\n💰 Valor: *${fmt(total)}*\n\nDesejo a você um maravilhoso dia cheio de bênçãos! 🙏✨`
                        );
                    const label = isOverdue ? "Cobrar" : "Lembrete";
                    return (
                      <a
                        href={`https://wa.me/55${phone}?text=${msg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ background: isOverdue ? "linear-gradient(135deg,#25d366,#128c7e)" : "linear-gradient(135deg,#3b82f6,#2563eb)", border: "none", borderRadius: 10, padding: "9px 13px", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, textDecoration: "none", boxShadow: isOverdue ? "0 3px 10px rgba(37,211,102,0.3)" : "0 3px 10px rgba(59,130,246,0.3)" }}
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15 }}>
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        {label}
                      </a>
                    );
                  })()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {pixModal && (
        <Modal title="Pagar via Pix" onClose={() => setPixModal(null)}>
          <div style={{ fontSize: 13, color: "#8896b0" }}>Pague para <strong style={{ color: "#1a1f36" }}>{pixModal.merchantName}</strong></div>
          <div style={S.card}>
            <div style={{ fontSize: 12, color: "#8896b0", marginBottom: 4 }}>Tipo da chave</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#4f5b7c", textTransform: "capitalize", marginBottom: 14 }}>{pixModal.merchantPixType}</div>
            <div style={{ fontSize: 12, color: "#8896b0", marginBottom: 6 }}>Chave Pix</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: "#4f6ef7", wordBreak: "break-all" }}>{pixModal.merchantPix}</div>
              <button onClick={() => copyPix(pixModal.merchantPix)} style={{ flexShrink: 0, background: copied ? "rgba(34,197,94,0.15)" : "rgba(79,110,247,0.15)", border: copied ? "1.5px solid rgba(34,197,94,0.4)" : "1.5px solid rgba(79,110,247,0.4)", borderRadius: 10, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, color: copied ? "#22c55e" : "#4f6ef7", transition: "all 0.2s", whiteSpace: "nowrap" }}>
                {copied ? <>{Icon.check} Copiado!</> : <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>Copiar</>}
              </button>
            </div>
          </div>
          <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#7b88a8", fontSize: 15 }}>Total</span>
            <span style={{ color: "#1a1f36", fontSize: 18, fontWeight: 800 }}>{fmt(calcTotal(pixModal.amount, pixModal.interestRate))}</span>
          </div>
          <div style={{ fontSize: 12, color: "#8896b0", textAlign: "center" }}>Após pagar, confirme aqui para marcar como pago</div>
          <button style={S.btnGreen} onClick={() => markPaid(pixModal.id)}>{Icon.check} Confirmar pagamento</button>
        </Modal>
      )}
    </>
  );
}

function EditProfileScreen({ user, onBack, onSave }) {
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    cpf: user.cpf || "",
    pix: user.pix || "",
    pixType: user.pixType || "cpf",
    logoImg: user.logoImg || "",
    avatarImg: user.avatarImg || "",
  });
  const [changingPin, setChangingPin] = useState(false);
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinStep, setPinStep] = useState("old"); // "old" | "new"
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const saveProfile = () => {
    if (!form.name || !form.email) { setError("Nome e email são obrigatórios."); return; }
    if (!form.pix) { setError("Informe a chave Pix."); return; }
    const users = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
    const emailConflict = users.find((u) => u.email === form.email && u.id !== user.id);
    if (emailConflict) { setError("Este email já está em uso."); return; }
    const updated = users.map((u) => u.id === user.id ? { ...u, ...form } : u);
    localStorage.setItem("fiado_users", JSON.stringify(updated));
    setError("");
    setSuccess("Perfil atualizado!");
    setTimeout(() => { setSuccess(""); onSave({ ...user, ...form }); }, 1200);
  };

  const confirmPinChange = () => {
    if (pinStep === "old") {
      if (oldPin !== user.securityPin) { setError("PIN atual incorreto."); setOldPin(""); return; }
      setError(""); setPinStep("new");
    } else {
      if (newPin.length < 4) { setError("Digite 4 dígitos."); return; }
      const users = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
      const updated = users.map((u) => u.id === user.id ? { ...u, securityPin: newPin } : u);
      localStorage.setItem("fiado_users", JSON.stringify(updated));
      onSave({ ...user, securityPin: newPin });
      setChangingPin(false); setOldPin(""); setNewPin(""); setPinStep("old");
      setSuccess("PIN alterado com sucesso!"); setTimeout(() => setSuccess(""), 2000);
    }
  };

  if (changingPin) {
    return (
      <>
        <div style={S.header}>
          <button style={S.iconBtn} onClick={() => { setChangingPin(false); setOldPin(""); setNewPin(""); setPinStep("old"); setError(""); }}>{Icon.back}</button>
          <span style={S.headerTitle}>{pinStep === "old" ? "PIN atual" : "Novo PIN"}</span>
          <div style={{ width: 28 }} />
        </div>
        <div style={{...S.screen}}>
          <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
            <div style={{ fontSize: 13, color: "#4f5b7c" }}>{pinStep === "old" ? "Digite seu PIN atual para confirmar" : "Escolha seu novo PIN de 4 dígitos"}</div>
          </div>
          <div style={{ ...S.card, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "24px 16px" }}>
            <div style={{ fontSize: 28 }}>{pinStep === "old" ? "🔒" : "🔑"}</div>
            <PinPad value={pinStep === "old" ? oldPin : newPin} onChange={pinStep === "old" ? setOldPin : setNewPin} length={4} />
          </div>
          {error && <div style={S.errorBox}>{error}</div>}
          <button
            style={{ ...S.btnPrimary, opacity: (pinStep === "old" ? oldPin : newPin).length < 4 ? 0.5 : 1 }}
            onClick={confirmPinChange}
            disabled={(pinStep === "old" ? oldPin : newPin).length < 4}
          >
            {pinStep === "old" ? "Confirmar" : "Salvar novo PIN"}
          </button>
        </div>
      </>
    );
  }

  const [editingImg, setEditingImg] = useState(null); // null | "logoImg" | "avatarImg"
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState("");

  const applyUrl = () => {
    const url = urlInput.trim();
    if (!url) { setUrlError("Cole uma URL de imagem."); return; }
    const img = new Image();
    img.onload = () => { setForm(f => ({ ...f, [editingImg]: url })); setEditingImg(null); setUrlInput(""); setUrlError(""); };
    img.onerror = () => setUrlError("URL inválida ou imagem não carregou. Tente outra.");
    img.src = url;
  };

  return (
    <>
      <div style={S.header}>
        <button style={S.iconBtn} onClick={onBack}>{Icon.back}</button>
        <span style={S.headerTitle}>Editar perfil</span>
        <div style={{ width: 28 }} />
      </div>
      <div style={S.screen}>

        {/* Fotos */}
        <div style={S.card}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1f36", marginBottom: 14 }}>Fotos do perfil</div>
          <div style={{ display: "flex", gap: 16 }}>

            {/* Logo comerciante */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ width: 72, height: 72, borderRadius: 18, overflow: "hidden", background: "linear-gradient(135deg,#4f6ef7,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {form.logoImg
                  ? <img src={form.logoImg} alt="logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <span style={{ fontSize: 30 }}>🏪</span>}
              </div>
              <button
                onClick={() => { setEditingImg("logoImg"); setUrlInput(form.logoImg || ""); setUrlError(""); }}
                style={{ background: "rgba(79,110,247,0.12)", border: "1.5px solid rgba(79,110,247,0.3)", borderRadius: 8, padding: "5px 10px", color: "#4f6ef7", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
              >📷 Trocar logo</button>
              <span style={{ fontSize: 10, color: "#8896b0", textAlign: "center" }}>Logo do comerciante</span>
            </div>

            <div style={{ width: 1, background: "#2a2d3e" }} />

            {/* Foto cliente */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ width: 72, height: 72, borderRadius: 36, overflow: "hidden", background: "linear-gradient(135deg,#a855f7,#4f6ef7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {form.avatarImg
                  ? <img src={form.avatarImg} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <span style={{ fontSize: 30 }}>👤</span>}
              </div>
              <button
                onClick={() => { setEditingImg("avatarImg"); setUrlInput(form.avatarImg || ""); setUrlError(""); }}
                style={{ background: "rgba(168,85,247,0.12)", border: "1.5px solid rgba(168,85,247,0.3)", borderRadius: 8, padding: "5px 10px", color: "#a855f7", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
              >📷 Trocar foto</button>
              <span style={{ fontSize: 10, color: "#8896b0", textAlign: "center" }}>Foto do cliente</span>
            </div>

          </div>

          {/* URL input panel */}
          {editingImg && (
            <div style={{ marginTop: 16, padding: "14px", background: "#f4f6fb", borderRadius: 12, border: "1px solid #2a2d3e" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#4f5b7c", marginBottom: 8 }}>
                {editingImg === "logoImg" ? "🏪 URL da logo" : "👤 URL da foto"}
              </div>
              <div style={{ fontSize: 11, color: "#8896b0", marginBottom: 8 }}>
                Cole o link direto de uma imagem (termina em .jpg, .png, etc)
              </div>
              <input
                style={{ ...S.input, fontSize: 12, marginBottom: 8 }}
                value={urlInput}
                onChange={e => { setUrlInput(e.target.value); setUrlError(""); }}
                placeholder="https://exemplo.com/imagem.jpg"
                autoFocus
              />
              {urlError && <div style={{ ...S.errorBox, marginBottom: 8, fontSize: 11 }}>{urlError}</div>}
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={applyUrl} style={{ ...S.btnPrimary, padding: "10px", fontSize: 13 }}>Aplicar</button>
                <button onClick={() => { setEditingImg(null); setUrlInput(""); setUrlError(""); }} style={{ ...S.btnSecondary, padding: "10px", fontSize: 13 }}>Cancelar</button>
              </div>
            </div>
          )}
        </div>

        {/* Nome */}
        <div>
          <label style={S.label}>Nome completo</label>
          <input style={S.input} value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="Seu nome" />
        </div>

        {/* Email */}
        <div>
          <label style={S.label}>Email</label>
          <input style={S.input} value={form.email} onChange={(e) => upd("email", e.target.value)} placeholder="seu@email.com" type="email" />
        </div>

        {/* Telefone */}
        <div>
          <label style={S.label}>Telefone (WhatsApp)</label>
          <input style={S.input} value={form.phone} onChange={(e) => upd("phone", e.target.value.replace(/\D/g,""))} placeholder="11999990000" type="tel" inputMode="numeric" />
        </div>

        {/* CPF */}
        <div>
          <label style={S.label}>CPF</label>
          <input style={S.input} value={form.cpf} onChange={(e) => {
            const nums = e.target.value.replace(/\D/g,"").slice(0,11);
            const fmtd = nums.replace(/^(\d{3})(\d{3})(\d{3})(\d{0,2}).*/, (_,a,b,c,d)=>`${a}.${b}.${c}${d?"-"+d:""}`);
            upd("cpf", fmtd);
          }} placeholder="000.000.000-00" type="text" inputMode="numeric" />
        </div>

        {/* Pix */}
        <div style={S.card}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1f36", marginBottom: 12 }}>Chave Pix</div>
          <div style={{ marginBottom: 12 }}>
            <label style={S.label}>Tipo da chave</label>
            <select style={{ ...S.input, appearance: "none" }} value={form.pixType} onChange={(e) => upd("pixType", e.target.value)}>
              <option value="cpf">CPF</option>
              <option value="email">Email</option>
              <option value="telefone">Telefone</option>
              <option value="aleatoria">Chave aleatória</option>
            </select>
          </div>
          <div>
            <label style={S.label}>Chave</label>
            <input style={S.input} value={form.pix} onChange={(e) => upd("pix", e.target.value)} placeholder="Sua chave Pix" />
          </div>
        </div>

        {/* PIN */}
        <button
          onClick={() => { setChangingPin(true); setError(""); }}
          style={{ ...S.card, textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>🔐</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#1a1f36" }}>PIN de segurança</div>
              <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>Alterar PIN de 4 dígitos</div>
            </div>
          </div>
          <svg viewBox="0 0 24 24" fill="none" stroke="#4a4f6a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>

        {error && <div style={S.errorBox}>{error}</div>}
        {success && <div style={S.successBox}>✓ {success}</div>}

        <button style={S.btnPrimary} onClick={saveProfile}>Salvar alterações</button>
      </div>
    </>
  );
}

function MerchantScreen({ user, onBack }) {
  const [step, setStep] = useState("search"); // search | form | pin | success
  const [tab, setTab] = useState("novo"); // "novo" | "historico"
  const [query, setQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [plan, setPlan] = useState("3dias");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [users] = useState(() => JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS)));
  const [salesHistory, setSalesHistory] = useState([]);

  const loadHistory = () => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const allUsers = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
    const mine = all
      .filter((d) => d.merchantId === user.id)
      .map((d) => ({ ...d, clientName: allUsers.find((u) => u.id === d.clientId)?.name || "Cliente" }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setSalesHistory(mine);
  };

  useEffect(() => { loadHistory(); }, [user.id]);

  const clients = users.filter((u) => u.id !== user.id);
  const filtered = query.length > 0
    ? clients.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.email.toLowerCase().includes(query.toLowerCase()))
    : [];

  const planInfo = PLANS[plan];
  const amountNum = parseFloat(amount) || 0;
  const total = calcTotal(amountNum, planInfo.interest);

  const confirmPin = () => {
    if (pin !== selectedClient.securityPin) {
      setError("PIN incorreto. O cliente deve digitar o PIN dele.");
      setPin("");
      return;
    }
    // Save debt
    const debts = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const dueDate = new Date(Date.now() + planInfo.days * 24 * 60 * 60 * 1000).toISOString();
    debts.push({
      id: Date.now().toString(),
      clientId: selectedClient.id,
      merchantId: user.id,
      merchantName: user.name,
      merchantPix: user.pix,
      merchantPixType: user.pixType,
      amount: amountNum,
      description: desc || "Compra no fiado",
      dueDate,
      interestRate: planInfo.interest,
      plan,
      status: "pendente",
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("fiado_debts", JSON.stringify(debts));
    loadHistory();
    setStep("success");
  };

  if (step === "success") {
    return (
      <>
        <div style={S.header}>
          <button style={S.iconBtn} onClick={onBack}>{Icon.back}</button>
          <span style={S.headerTitle}>Fiado lançado!</span>
          <div style={{ width: 28 }} />
        </div>
        <div style={{ ...S.screen, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ fontSize: 64 }}>✅</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1f36" }}>Deu certo!</div>
          <div style={{ fontSize: 14, color: "#8896b0" }}>
            Fiado de <strong style={{ color: "#4f6ef7" }}>{fmt(total)}</strong> lançado para<br />
            <strong style={{ color: "#1a1f36" }}>{selectedClient.name}</strong>
          </div>
          <div style={{ ...S.card, width: "100%", marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ color: "#8896b0", fontSize: 13 }}>Prazo</span>
              <span style={{ color: "#1a1f36", fontSize: 13, fontWeight: 600 }}>{planInfo.label}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#8896b0", fontSize: 13 }}>Juros</span>
              <span style={{ color: planInfo.interest > 0 ? "#eab308" : "#22c55e", fontSize: 13, fontWeight: 600 }}>
                {planInfo.interest > 0 ? `${planInfo.interest}%` : "Nenhum"}
              </span>
            </div>
          </div>
          <button style={S.btnPrimary} onClick={onBack}>Voltar ao início</button>
        </div>
      </>
    );
  }

  if (step === "pin") {
    return (
      <>
        <div style={S.header}>
          <button style={S.iconBtn} onClick={() => { setStep("form"); setPin(""); setError(""); }}>{Icon.back}</button>
          <span style={S.headerTitle}>PIN do cliente</span>
          <div style={{ width: 28 }} />
        </div>
        <div style={{...S.screen}}>
          <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
            <div style={{ fontSize: 13, color: "#7b88a8" }}>Passe o celular para</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1a1f36" }}>{selectedClient.name}</div>
            <div style={{ fontSize: 12, color: "#8896b0", marginTop: 4 }}>Pedir que ele digite o PIN de segurança</div>
          </div>
          <div style={{ ...S.card, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, padding: "24px 16px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32 }}>🔐</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36", marginTop: 8 }}>Digite seu PIN</div>
              <div style={{ fontSize: 12, color: "#8896b0", marginTop: 4 }}>
                Confirmar compra de {fmt(total)}
              </div>
            </div>
            <PinPad value={pin} onChange={setPin} length={4} />
          </div>
          {error && <div style={S.errorBox}>{error}</div>}
          <button
            style={{ ...S.btnPrimary, opacity: pin.length < 4 ? 0.5 : 1 }}
            onClick={confirmPin}
            disabled={pin.length < 4}
          >
            Confirmar
          </button>
        </div>
      </>
    );
  }

  if (step === "form") {
    return (
      <>
        <div style={S.header}>
          <button style={S.iconBtn} onClick={() => setStep("search")}>{Icon.back}</button>
          <span style={S.headerTitle}>Lançar fiado</span>
          <div style={{ width: 28 }} />
        </div>
        <div style={S.screen}>
          <div style={S.card}>
            <div style={{ fontSize: 12, color: "#8896b0" }}>Cliente selecionado</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36", marginTop: 4 }}>{selectedClient.name}</div>
            <div style={{ fontSize: 12, color: "#8896b0" }}>{selectedClient.email}</div>
          </div>

          <div>
            <label style={S.label}>Valor (R$)</label>
            <input
              style={{ ...S.input, fontSize: 22, fontWeight: 700, textAlign: "center" }}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(",", "."))}
              placeholder="0,00"
              type="number"
              inputMode="decimal"
              min="0"
            />
          </div>

          <div>
            <label style={S.label}>Descrição (opcional)</label>
            <input style={S.input} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ex: Pão, café, refrigerante..." />
          </div>

          <div>
            <label style={S.label}>Prazo para pagamento</label>
            <div style={{ display: "flex", gap: 8 }}>
              {Object.entries(PLANS).map(([key, info]) => (
                <button key={key} style={S.planBtn(plan === key)} onClick={() => setPlan(key)}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: plan === key ? "#4f6ef7" : "#4f5b7c" }}>{info.label}</div>
                  <div style={{ fontSize: 10, color: plan === key ? "#4f6ef7" : "#8896b0", marginTop: 3 }}>{info.tag}</div>
                </button>
              ))}
            </div>
          </div>

          {amountNum > 0 && (
            <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#7b88a8", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>Resumo da venda</div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: "#7b88a8", fontSize: 14 }}>Valor</span>
                <span style={{ color: "#1a1f36", fontSize: 14, fontWeight: 600 }}>{fmt(amountNum)}</span>
              </div>
              {planInfo.interest > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ color: "#7b88a8", fontSize: 14 }}>Juros ({planInfo.interest}%)</span>
                  <span style={{ color: "#b45309", fontSize: 14, fontWeight: 600 }}>+ {fmt(total - amountNum)}</span>
                </div>
              )}
              <div style={{ height: 1, background: "#d0d8f5", margin: "8px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                <span style={{ color: "#4f5b7c", fontSize: 15, fontWeight: 700 }}>Total a pagar</span>
                <span style={{ color: "#4f6ef7", fontSize: 18, fontWeight: 800 }}>{fmt(total)}</span>
              </div>
            </div>
          )}

          <button
            style={{ ...S.btnPrimary, opacity: amountNum <= 0 ? 0.5 : 1 }}
            onClick={() => { if (amountNum > 0) { setPin(""); setError(""); setStep("pin"); } }}
            disabled={amountNum <= 0}
          >
            Solicitar PIN do cliente
          </button>
        </div>
      </>
    );
  }

  // Search + History tabs
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
  const totalVendido = salesHistory.filter(d => d.status !== "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
  const totalRecebido = salesHistory.filter(d => d.status === "pago").reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);

  return (
    <>
      <div style={S.header}>
        <button style={S.iconBtn} onClick={onBack}>{Icon.back}</button>
        <span style={S.headerTitle}>Comerciante</span>
        <div style={{ width: 28 }} />
      </div>

      {/* Tab bar */}
      <div style={{ display: "flex", background: "#ffffff", borderBottom: "1px solid #2a2d3e" }}>
        {[["novo", "Lançar fiado"], ["historico", "Histórico"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              flex: 1, padding: "12px 0", border: "none", background: "none", cursor: "pointer",
              fontSize: 13, fontWeight: 700,
              color: tab === key ? "#4f6ef7" : "#4a4f6a",
              borderBottom: tab === key ? "2px solid #4f6ef7" : "2px solid transparent",
              transition: "all 0.15s",
            }}
          >
            {label}
            {key === "historico" && salesHistory.length > 0 && (
              <span style={{ marginLeft: 6, background: "#4f6ef7", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: 800, padding: "1px 6px" }}>
                {salesHistory.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "novo" && (
        <div style={S.screen}>
          <div style={{ fontSize: 14, color: "#8896b0" }}>Busque o cliente pelo nome ou email</div>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#8896b0" }}>{Icon.search}</div>
            <input
              style={{ ...S.input, paddingLeft: 40 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nome ou email do cliente..."
            />
          </div>
          {query.length > 0 && filtered.length === 0 && (
            <div style={{ textAlign: "center", color: "#8896b0", fontSize: 13, padding: "20px 0" }}>
              Nenhum cliente encontrado
            </div>
          )}
          {filtered.map((c) => (
            <button
              key={c.id}
              style={{ ...S.card, textAlign: "left", cursor: "pointer", border: "1.5px solid #2a2d3e", width: "100%" }}
              onClick={() => { setSelectedClient(c); setStep("form"); }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#4f6ef7,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                  {c.name[0]}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: "#8896b0" }}>{c.email}</div>
                </div>
              </div>
            </button>
          ))}
          {query.length === 0 && (
            <div style={{ ...S.card, textAlign: "center", padding: "32px 20px" }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
              <div style={{ color: "#8896b0", fontSize: 14 }}>Digite para buscar um cliente</div>
            </div>
          )}
        </div>
      )}

      {tab === "historico" && (
        <div style={S.screen}>
          {/* Resumo */}
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5", flex: 1, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#7b88a8", marginBottom: 4 }}>A receber</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#4f6ef7" }}>{fmt(totalVendido)}</div>
            </div>
            <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5", flex: 1, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#7b88a8", marginBottom: 4 }}>Recebido</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#22c55e" }}>{fmt(totalRecebido)}</div>
            </div>
          </div>

          {salesHistory.length === 0 && (
            <div style={{ ...S.card, textAlign: "center", padding: "40px 20px" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36" }}>Nenhuma venda ainda</div>
              <div style={{ fontSize: 13, color: "#8896b0", marginTop: 4 }}>Suas vendas no fiado aparecem aqui</div>
            </div>
          )}

          {salesHistory.map((d) => {
            const total = calcTotal(d.amount, d.interestRate);
            const overdue = d.status !== "pago" && daysLeft(d.dueDate) < 0;
            const days = d.status !== "pago" ? daysLeft(d.dueDate) : null;
            return (
              <div key={d.id} style={{ ...S.debtCard(overdue) }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div style={{ flex: 1, marginRight: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{d.clientName}</div>
                    <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>{d.description}</div>
                  </div>
                  {d.status === "pago"
                    ? <span style={S.tagGreen}>✓ Pago</span>
                    : overdue
                      ? <span style={S.tagRed}>Vencido</span>
                      : days <= 2
                        ? <span style={S.tagYellow}>{days}d restantes</span>
                        : <span style={S.tagGreen}>{days}d restantes</span>
                  }
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ color: "#8896b0", fontSize: 12 }}>Lançado em</span>
                  <span style={{ color: "#4f5b7c", fontSize: 12 }}>{fmtDate(d.createdAt)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ color: "#8896b0", fontSize: 12 }}>Prazo</span>
                  <span style={{ color: "#4f5b7c", fontSize: 12 }}>{PLANS[d.plan]?.label || d.plan}</span>
                </div>
                {d.status === "pago" && d.paidAt && (
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ color: "#8896b0", fontSize: 12 }}>Pago em</span>
                    <span style={{ color: "#22c55e", fontSize: 12 }}>{fmtDate(d.paidAt)}</span>
                  </div>
                )}
                <div style={S.divider} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <span style={{ color: "#8896b0", fontSize: 13 }}>Total</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: d.status === "pago" ? "#22c55e" : "#f0f0f0" }}>{fmt(total)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function ClientScreen({ user, onBack }) {
  const [allDebts, setAllDebts] = useState([]);
  const [pixModal, setPixModal] = useState(null);
  const [tab, setTab] = useState("pendente"); // "pendente" | "historico"
  const [copied, setCopied] = useState(false);

  const loadDebts = () => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    setAllDebts(all.filter((d) => d.clientId === user.id));
  };

  useEffect(() => { loadDebts(); }, [user.id]);

  const pending = allDebts.filter((d) => d.status !== "pago");
  const history = allDebts.filter((d) => d.status === "pago");
  const totalOwed = pending.reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);
  const totalPaid = history.reduce((s, d) => s + calcTotal(d.amount, d.interestRate), 0);

  const markPaid = (id) => {
    const all = JSON.parse(localStorage.getItem("fiado_debts") || JSON.stringify(INITIAL_DEBTS));
    const upd = all.map((d) => d.id === id ? { ...d, status: "pago", paidAt: new Date().toISOString() } : d);
    localStorage.setItem("fiado_debts", JSON.stringify(upd));
    loadDebts();
    setPixModal(null);
  };

  const copyPix = (key) => {
    navigator.clipboard.writeText(key).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const getTag = (d) => {
    const days = daysLeft(d.dueDate);
    if (days < 0) return <span style={S.tagRed}>Vencido</span>;
    if (days <= 2) return <span style={S.tagYellow}>{days}d restantes</span>;
    return <span style={S.tagGreen}>{days}d restantes</span>;
  };

  const fmtDate = (iso) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });

  return (
    <>
      <div style={S.header}>
        <button style={S.iconBtn} onClick={onBack}>{Icon.back}</button>
        <span style={S.headerTitle}>Meus fiados</span>
        <div style={{ width: 28 }} />
      </div>

      {/* Tab bar */}
      <div style={{ display: "flex", background: "#ffffff", borderBottom: "1px solid #2a2d3e" }}>
        {[["pendente", "Em aberto"], ["historico", "Histórico"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              flex: 1, padding: "12px 0", border: "none", background: "none", cursor: "pointer",
              fontSize: 13, fontWeight: 700,
              color: tab === key ? "#4f6ef7" : "#4a4f6a",
              borderBottom: tab === key ? "2px solid #4f6ef7" : "2px solid transparent",
              transition: "all 0.15s",
            }}
          >
            {label}
            {key === "pendente" && pending.length > 0 && (
              <span style={{ marginLeft: 6, background: "#ef4444", color: "#fff", borderRadius: 10, fontSize: 10, fontWeight: 800, padding: "1px 6px" }}>
                {pending.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={S.screen}>
        {/* ── Em aberto ── */}
        {tab === "pendente" && (
          <>
            {pending.length > 0 && (
              <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
                <div style={{ fontSize: 12, color: "#7b88a8" }}>Total em aberto</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#ef4444", marginTop: 4 }}>{fmt(totalOwed)}</div>
                <div style={{ fontSize: 12, color: "#8896b0", marginTop: 4 }}>
                  {pending.length} compra{pending.length > 1 ? "s" : ""} pendente{pending.length > 1 ? "s" : ""}
                </div>
              </div>
            )}
            {pending.length === 0 && (
              <div style={{ ...S.card, textAlign: "center", padding: "40px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36" }}>Tudo em dia!</div>
                <div style={{ fontSize: 13, color: "#8896b0", marginTop: 4 }}>Você não tem fiados pendentes</div>
              </div>
            )}
            {pending.map((d) => {
              const total = calcTotal(d.amount, d.interestRate);
              const overdue = daysLeft(d.dueDate) < 0;
              return (
                <div key={d.id} style={S.debtCard(overdue)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{d.merchantName}</div>
                      <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>{d.description}</div>
                    </div>
                    {getTag(d)}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: "#8896b0", fontSize: 13 }}>Valor</span>
                    <span style={{ color: "#1a1f36", fontSize: 13 }}>{fmt(d.amount)}</span>
                  </div>
                  {d.interestRate > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ color: "#8896b0", fontSize: 13 }}>Juros ({d.interestRate}%)</span>
                      <span style={{ color: "#eab308", fontSize: 13 }}>+ {fmt(total - d.amount)}</span>
                    </div>
                  )}
                  <div style={S.divider} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{fmt(total)}</span>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button style={S.btnGreen} onClick={() => setPixModal(d)}>
                        {Icon.pix} Pagar via Pix
                      </button>
                      {overdue && (() => {
                        const allUsers = JSON.parse(localStorage.getItem("fiado_users") || JSON.stringify(INITIAL_USERS));
                        const merchant = allUsers.find(u => u.id === d.merchantId);
                        const phone = merchant?.phone;
                        if (!phone) return null;
                        const daysOver = Math.abs(daysLeft(d.dueDate));
                        const msg = encodeURIComponent(
                          `Olá ${d.merchantName}! 👋\n\nSou ${user.name} e estou entrando em contato sobre meu fiado vencido há ${daysOver} dia${daysOver !== 1 ? "s" : ""}.\n\n📋 *${d.description}*\n💰 Valor: *${fmt(total)}*\n\nGostaria de negociar um novo prazo para pagamento. Podemos conversar? 🙏`
                        );
                        return (
                          <a
                            href={`https://wa.me/55${phone}?text=${msg}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ background: "linear-gradient(135deg,#f97316,#ea580c)", border: "none", borderRadius: 10, padding: "9px 13px", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, textDecoration: "none", boxShadow: "0 3px 10px rgba(249,115,22,0.3)" }}
                          >
                            <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15 }}>
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                            </svg>
                            Negociar prazo
                          </a>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ── Histórico ── */}
        {tab === "historico" && (
          <>
            {history.length > 0 && (
              <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5" }}>
                <div style={{ fontSize: 12, color: "#7b88a8" }}>Total pago</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: "#22c55e", marginTop: 4 }}>{fmt(totalPaid)}</div>
                <div style={{ fontSize: 12, color: "#8896b0", marginTop: 4 }}>
                  {history.length} pagamento{history.length > 1 ? "s" : ""} realizado{history.length > 1 ? "s" : ""}
                </div>
              </div>
            )}
            {history.length === 0 && (
              <div style={{ ...S.card, textAlign: "center", padding: "40px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1f36" }}>Sem histórico ainda</div>
                <div style={{ fontSize: 13, color: "#8896b0", marginTop: 4 }}>Pagamentos confirmados aparecem aqui</div>
              </div>
            )}
            {history.map((d) => {
              const total = calcTotal(d.amount, d.interestRate);
              return (
                <div key={d.id} style={{ ...S.debtCard(false), borderColor: "rgba(34,197,94,0.2)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1f36" }}>{d.merchantName}</div>
                      <div style={{ fontSize: 12, color: "#8896b0", marginTop: 2 }}>{d.description}</div>
                    </div>
                    <span style={S.tagGreen}>✓ Pago</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: "#8896b0", fontSize: 12 }}>Compra em</span>
                    <span style={{ color: "#4f5b7c", fontSize: 12 }}>{fmtDate(d.createdAt)}</span>
                  </div>
                  {d.paidAt && (
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ color: "#8896b0", fontSize: 12 }}>Pago em</span>
                      <span style={{ color: "#22c55e", fontSize: 12 }}>{fmtDate(d.paidAt)}</span>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: "#8896b0", fontSize: 12 }}>Prazo</span>
                    <span style={{ color: "#4f5b7c", fontSize: 12 }}>{PLANS[d.plan]?.label || d.plan}</span>
                  </div>
                  <div style={S.divider} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                    <span style={{ color: "#8896b0", fontSize: 13 }}>Total pago</span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "#22c55e" }}>{fmt(total)}</span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Pix Modal */}
      {pixModal && (
        <Modal title="Pagar via Pix" onClose={() => setPixModal(null)}>
          <div style={{ fontSize: 13, color: "#8896b0" }}>
            Pague para <strong style={{ color: "#1a1f36" }}>{pixModal.merchantName}</strong>
          </div>

          <div style={S.card}>
            <div style={{ fontSize: 12, color: "#8896b0", marginBottom: 4 }}>Tipo da chave</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#4f5b7c", textTransform: "capitalize", marginBottom: 14 }}>
              {pixModal.merchantPixType}
            </div>

            <div style={{ fontSize: 12, color: "#8896b0", marginBottom: 6 }}>Chave Pix</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1, fontSize: 15, fontWeight: 700, color: "#4f6ef7", wordBreak: "break-all" }}>
                {pixModal.merchantPix}
              </div>
              <button
                onClick={() => copyPix(pixModal.merchantPix)}
                title="Copiar chave Pix"
                style={{
                  flexShrink: 0,
                  background: copied ? "rgba(34,197,94,0.15)" : "rgba(79,110,247,0.15)",
                  border: copied ? "1.5px solid rgba(34,197,94,0.4)" : "1.5px solid rgba(79,110,247,0.4)",
                  borderRadius: 10,
                  padding: "8px 12px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 700,
                  color: copied ? "#22c55e" : "#4f6ef7",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
              >
                {copied ? (
                  <>{Icon.check} Copiado!</>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                    </svg>
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          <div style={{ background: "#eef1fc", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #d0d8f5", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#7b88a8", fontSize: 15 }}>Total</span>
            <span style={{ color: "#1a1f36", fontSize: 18, fontWeight: 800 }}>{fmt(calcTotal(pixModal.amount, pixModal.interestRate))}</span>
          </div>
          <div style={{ fontSize: 12, color: "#8896b0", textAlign: "center" }}>
            Após pagar, confirme aqui para marcar como pago
          </div>
          <button style={S.btnGreen} onClick={() => markPaid(pixModal.id)}>
            {Icon.check} Confirmar pagamento
          </button>
        </Modal>
      )}
    </>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("login"); // login | register | home | merchant | client
  const [user, setUser] = useState(null);

  // Init localStorage — re-seed if data is in old format (had "type" field)
  useEffect(() => {
    const stored = localStorage.getItem("fiado_users");
    const needsReset = !stored || JSON.parse(stored).some((u) => u.type !== undefined);
    if (needsReset) {
      localStorage.setItem("fiado_users", JSON.stringify(INITIAL_USERS));
      localStorage.setItem("fiado_debts", JSON.stringify(INITIAL_DEBTS));
    }
  }, []);

  const [filterNav, setFilterNav] = useState({ role: null, filter: null });

  const login = (u) => { setUser(u); setScreen("home"); };
  const logout = () => { setUser(null); setScreen("login"); };
  const saveProfile = (updated) => { setUser(updated); setScreen("home"); };
  const goFilter = (role, filter) => { setFilterNav({ role, filter }); setScreen("filtered"); };

  return (
    <div style={S.app}>
      <div style={S.phone}>
        {screen === "login" && <LoginScreen onLogin={login} onRegister={() => setScreen("register")} />}
        {screen === "register" && <RegisterScreen onBack={() => setScreen("login")} onDone={login} />}
        {screen === "home" && user && <HomeScreen user={user} onLogout={logout} onRole={(r) => setScreen(r)} onEditProfile={() => setScreen("editProfile")} onFilter={goFilter} />}
        {screen === "filtered" && user && <FilteredListScreen user={user} role={filterNav.role} filter={filterNav.filter} onBack={() => setScreen("home")} />}
        {screen === "editProfile" && user && <EditProfileScreen user={user} onBack={() => setScreen("home")} onSave={saveProfile} />}
        {screen === "comerciante" && user && <MerchantScreen user={user} onBack={() => setScreen("home")} />}
        {screen === "cliente" && user && <ClientScreen user={user} onBack={() => setScreen("home")} />}
      </div>
    </div>
  );
}
