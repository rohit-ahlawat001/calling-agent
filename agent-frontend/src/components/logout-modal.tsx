const Logout = ({ onClose }) => {
  const handleLogout = () => {
    // debugger;
    localStorage.clear();

    window.location.href = "/login";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white p-4 rounded-lg shadow-lg w-96">
        <h1 className="text-2xl text-black font-bold mb-2">Are you sure?</h1>

        <p className="text-gray-600 mb-4 font-medium">
          Are you sure you want to log out of your account?
        </p>

        <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
          <button
            onClick={onClose}
            className="bg-gray-200 font-medium text-gray-700 px-4 py-2 rounded hover:bg-gray-300 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-500 font-medium text-white px-4 py-2 rounded hover:bg-red-600 cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Logout;
