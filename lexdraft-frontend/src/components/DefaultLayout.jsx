import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";   // ajuste caminho/nome
import Topbar from "./Topbar";     // ajuste caminho/nome

export default function DefaultLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar />
     <main className="flex-1 ml-0 md:ml-72 min-w-0">

        <Topbar />
        <Outlet />
      </main>
    </div>
  );
}
