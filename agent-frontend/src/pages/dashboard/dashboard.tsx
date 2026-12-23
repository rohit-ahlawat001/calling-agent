import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../pages/dashboard/sidebar";
import PreCall from "./preCallDashboard";
import ChatScreen from "./chatScreen";

const Dashboard = () => {
  const navigate = useNavigate();
  const [isCalling, setIsCalling] = useState(false);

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
          {isCalling ? <ChatScreen /> : <PreCall onStart={setIsCalling} />}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
