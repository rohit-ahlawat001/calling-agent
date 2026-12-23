import { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import adminLogo from "../../assets/adminLogo.png";
import Logout from "../../components/logout-modal";

const GlobalSidebar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showLogout, setShowLogout] = useState(false);

  const [chats] = useState([
    { id: 1, title: "Voice Agent Setup" },
    { id: 2, title: "API Integration" },
    { id: 3, title: "Debugging React Code" },
  ]);

  const filteredChats = chats.filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  useEffect(() => {
    const first = localStorage.getItem("setFirstName");
    const last = localStorage.getItem("setLastName");

    setFirstName(first || "");
    setLastName(last || "");
  }, []);

  return (
    <aside className="w-64 h-screen bg-gray-900 text-gray-100 flex flex-col p-4 border-r border-gray-800 justify-between">
      <div className="top-header">
        <div className="mb-4">
          <h2 className="text-xl font-bold">
            <img src={logo} alt="Logo" className="inline-block mr-2" />
          </h2>
        </div>

        <button
          onClick={() => console.log("New chat clicked")}
          className="w-full py-2 px-4 mb-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
        >
          + New Call
        </button>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-200 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
            Call History
          </h3>
          <ul className="space-y-1">
            {filteredChats.map((chat) => (
              <li
                key={chat.id}
                onClick={() => console.log("Selected chat id:", chat.id)}
                className="py-2 px-3 text-sm text-gray-300 hover:bg-gray-800 rounded-lg cursor-pointer truncate transition-colors"
              >
                {chat.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="top-bottom">
        <div className="innerDiv-content flex items-center p-2 gap-x-3 border-t border-gray-800 transition-colors">
          <img
            src={adminLogo}
            alt="Admin Logo"
            className="adminLogo h-12 w-12"
          />
          <div className="adminInfo">
            <p className="adminName">
              {firstName} {lastName}
            </p>
            <button
              onClick={() => setShowLogout(true)}
              className="adminLogout ml-0 pl-0 text-xs text-red-500 hover:cursor-pointer py-1 px-2 rounded"
            >
              Logout
            </button>
            {showLogout && <Logout onClose={() => setShowLogout(false)} />}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default GlobalSidebar;
