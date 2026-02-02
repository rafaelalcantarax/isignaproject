import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* SIDEBAR */}
      <Sidebar />

      {/* ÁREA PRINCIPAL */}
      <div className="flex-1 ml-0 md:ml-72 min-w-0">
        <Topbar />
        <div className="p-8">
          <Outlet /> 
        </div>
      </div>

    </div>
  );
}
