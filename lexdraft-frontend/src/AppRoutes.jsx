import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layout geral (Sidebar + Topbar)
import Layout from "./components/Layout";

// ✅ AuthLayout (sem sidebar/topbar)
import AuthLayout from "./components/auth/AuthLayout";

// ✅ Layout público (landing)
import PublicLayout from "./components/ui/PublicLayout";

// ✅ BlankLayout (SEM sidebar/topbar) — você disse que já criou
import BlankLayout from "./components/BlankLayout";

// Páginas internas
import Dashboard from "./pages/Dashboard";
import Templates from "./pages/Templates";
import Editor from "./pages/Editor";
import ContractList from "./pages/ContractList";
import ContractDetails from "./pages/ContractDetails";
import Settings from "./pages/Settings/Settings";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import AdminBlogList from "./pages/AdminBlogList";
import AdminBlogEditor from "./pages/AdminBlogEditor";


// ✅ Landing
import Landing from "./pages/Landing";

// Auth
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import VerifyEmail from "./pages/auth/VerifyEmail";
import VerifyWhatsapp from "./pages/auth/VerifyWhatsapp";
import SetPassword from "./pages/auth/SetPassword";

// Guards
import ProtectedRoute from "./routes/ProtectedRoute";
import ConfirmedGate from "./routes/ConfirmedGate";

// Choose Plan
import ChoosePlan from "./pages/ChoosePlan";

// Página pública do assinante
import PublicSign from "./pages/PublicSign";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ✅ LANDING (PÚBLICA) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
        </Route>

        {/* ✅ ROTAS DE AUTH (SEM LAYOUT PADRÃO) */}
        <Route
          path="/register"
          element={
            <AuthLayout heading="Deixe a papelada no passado, assine digitalmente.">
              <Register />
            </AuthLayout>
          }
        />

        <Route
          path="/login"
          element={
            <AuthLayout heading="Bem-vindo de volta.">
              <Login />
            </AuthLayout>
          }
        />

        <Route path="/blog" element={<Blog />} />
<Route path="/blog/:slug" element={<BlogPost />} />

<Route path="/app/blog" element={<AdminBlogList />} />
<Route path="/app/blog/new" element={<AdminBlogEditor />} />
<Route path="/app/blog/edit/:id" element={<AdminBlogEditor />} />

        <Route
          path="/verify-email"
          element={
            <AuthLayout heading="Confirme seu e-mail.">
              <VerifyEmail />
            </AuthLayout>
          }
        />

        <Route
          path="/verify-whatsapp"
          element={
            <AuthLayout heading="Confirme seu WhatsApp.">
              <VerifyWhatsapp />
            </AuthLayout>
          }
        />

        <Route
          path="/set-password"
          element={
            <AuthLayout heading="Crie sua senha.">
              <SetPassword />
            </AuthLayout>
          }
        />

        {/* ✅ CHOOSE PLAN: precisa estar logado, mas NÃO precisa estar confirmed */}
        <Route
          path="/choose-plan"
          element={
            <ProtectedRoute>
              <ChoosePlan />
            </ProtectedRoute>
          }
        />

        {/* ✅ EDITOR FULLSCREEN (token + confirmed, MAS SEM Layout) */}
        <Route
          element={
            <ProtectedRoute>
              <ConfirmedGate>
                <BlankLayout />
              </ConfirmedGate>
            </ProtectedRoute>
          }
        >
          <Route path="/editor/:templateId" element={<Editor />} />
        </Route>

        {/* ✅ ROTAS INTERNAS: precisa token + confirmed (COM Sidebar + Topbar) */}
        <Route
          element={
            <ProtectedRoute>
              <ConfirmedGate>
                <Layout />
              </ConfirmedGate>
            </ProtectedRoute>
          }
        >
          {/* ✅ Agora o app logado começa em /app */}
          <Route path="/app" element={<Dashboard />} />

          <Route path="/modelos" element={<Templates />} />
          {/* ❌ editor saiu daqui */}
          <Route path="/contratos" element={<ContractList />} />
          <Route path="/contrato/:id" element={<ContractDetails />} />
          <Route path="/configuracoes" element={<Settings />} />
        </Route>

        {/* ✅ ROTA PÚBLICA DO ASSINANTE (NÃO TEM LAYOUT) */}
        <Route path="/sign/token/:token" element={<PublicSign />} />
      </Routes>
    </BrowserRouter>
  );
}
