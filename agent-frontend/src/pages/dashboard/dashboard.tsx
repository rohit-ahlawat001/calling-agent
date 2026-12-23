import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../pages/dashboard/sidebar";
import PreCall from "./preCallDashboard";

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuth = localStorage.getItem("isAuthenticated");
    if (!isAuth) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  return (
    <>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-4 dashboard-main-wrapper">
          <PreCall />
        </div>
      </div>
    </>
  );
};

export default Dashboard;
