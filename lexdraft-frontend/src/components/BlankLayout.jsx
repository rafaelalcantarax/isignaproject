import { Outlet } from "react-router-dom";

export default function BlankLayout() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100">
      <Outlet />
    </div>
  );
}
