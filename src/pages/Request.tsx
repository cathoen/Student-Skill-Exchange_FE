import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

interface UserInfo {
  fullName: string;
  phoneNumber: string;
  creditPoints: number;
}

interface Category {
  id: string;
  name: string;
}

export interface HelpRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  category: Category;
  creditPoint: number;
  requesterId: UserInfo;
  helperId: UserInfo;
  help: number; // 1 = In Progress, 2 = Done
}

function Request() {
  const [activeTab, setActiveTab] = useState("My Helps");
  const [myRequests, setMyRequests] = useState<HelpRequest[]>([]);
  const [myHelps, setMyHelps] = useState<HelpRequest[]>([]);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [selectedHelp, setSelectedHelp] = useState<HelpRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [helpToConfirm, setHelpToConfirm] = useState<HelpRequest | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not logged in");

        const baseUrl = import.meta.env.VITE_BASE_URL;

        const response = await fetch(`${baseUrl}/api/requests/my-requests`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || "Failed to load data");
        }

        const data = await response.json();
        setMyRequests(data);
      } catch (err: any) {
        alert(err.message);
      }
    };

    const fetchMyHelps = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not logged in");

        const baseUrl = import.meta.env.VITE_BASE_URL;

        const response = await fetch(`${baseUrl}/api/requests/my-helps`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || "Failed to load data");
        }

        const data = await response.json();
        setMyHelps(data);
      } catch (err: any) {
        alert(err.message);
      }
    };

    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not logged in");

        const baseUrl = import.meta.env.VITE_BASE_URL;

        const response = await fetch(`${baseUrl}/api/user`, {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || "Failed to load data");
        }

        const data = await response.json();
        setUser(data);
      } catch (err: any) {
        alert(err.message);
      }
    };

    fetchMyRequests();
    fetchMyHelps();
    fetchUser();
  }, []);

  const handleDone = async (help: HelpRequest) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/api/requests/done/${help.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const err = await response.text();
        throw new Error(err);
      }

      setSuccessMessage("Marked as done & credits granted!");
      setSuccessModalOpen(true);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const HelpDetailsModal = () => {
    if (!isModalOpen || !selectedHelp) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-10 w-2/5 shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-cyan-800 text-center">Request Details</h2>

          <div className="space-y-2">
            <p><strong>Title:</strong> {selectedHelp.title}</p>
            <p><strong>Description:</strong> {selectedHelp.description}</p>
            <p><strong>Location:</strong> {selectedHelp.location}</p>
            <p><strong>Category:</strong> {selectedHelp.category.name}</p>
            <p><strong>Credit Points:</strong> {selectedHelp.creditPoint}</p>
            <p><strong>Requester Name:</strong> {selectedHelp.requesterId.fullName}</p>
            <p><strong>Requester Phone Number:</strong> {selectedHelp.requesterId.phoneNumber}</p>
            <p>
              <strong>Status:</strong>{" "}
              {selectedHelp.help === 0 ? "Pending" : selectedHelp.help === 1 ? "In Progress" : "Done"}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(false)}
            className="mt-4 bg-cyan-700 text-white px-4 py-2 rounded-lg w-full"
          >
            Close
          </button>
        </div>
      </div>
    );
  };

  const ConfirmDoneModal = () => {
    if (!confirmModalOpen || !helpToConfirm) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 w-1/3 shadow-xl">
          <h2 className="text-xl font-bold text-cyan-800 mb-4 text-center">
            Mark as Done?
          </h2>

          <p className="text-center mb-6">
            Are you sure you want to mark <strong>{helpToConfirm.title}</strong> as done?
            <br />
            This will give <strong>{helpToConfirm.creditPoint} credit points</strong> to the helper.
          </p>

          <div className="flex gap-4">
            <button
              onClick={() => setConfirmModalOpen(false)}
              className="flex-1 bg-gray-300 px-4 py-2 rounded-lg"
            >
              Cancel
            </button>

            <button
              onClick={() => {
                handleDone(helpToConfirm);
                setConfirmModalOpen(false);
              }}
              className="flex-1 bg-cyan-600 text-white px-4 py-2 rounded-lg"
            >
              Yes
            </button>
          </div>
        </div>
      </div>
    );
  };

  const SuccessModal = () => {
    if (!successModalOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8 w-1/3 shadow-xl text-center">
          <h2 className="text-xl font-bold text-green-700 mb-4">Success</h2>

          <p className="mb-6">{successMessage}</p>

          <button
            onClick={() => {
              setSuccessModalOpen(false);
              window.location.reload();
            }}
            className="bg-green-600 text-white px-4 py-2 rounded-lg w-full"
          >
            OK
          </button>
        </div>
      </div>
    );
  };
  
  return (
    <div className="w-full">
      <Navbar />
      <div className="mt-16 py-10 px-16">
        <h1 className="text-xl font-semibold mb-4">Credit Points: {user?.creditPoints}</h1>
        <div className="p-2 flex gap-2 w-full mb-4">
          <ul className="flex w-full text-center">
            <li
              className={`flex-1 cursor-pointer p-4 text-xl w-1/2 font-poppins text-cyan-800 border-b-2
                ${activeTab === "My Helps" ? "border-cyan-800" : ""}`}
              onClick={() => setActiveTab("My Helps")}
            >
              My Helps
            </li>
            <li
              className={`flex-1 cursor-pointer p-4 text-xl w-1/2 font-poppins text-cyan-800 border-b-2
                ${activeTab === "My Requests" ? "border-cyan-800" : ""}`}
              onClick={() => setActiveTab("My Requests")}
            >
              My Requests
            </li>
          </ul>
        </div>

        <div className="w-full">
          {activeTab === "My Helps" ? (
            myRequests.length === 0 ? (
              <p className="text-center">No Requests found.</p>
            ) : (
              <div className="w-full">
                <table className="w-full border-collapse rounded-xl overflow-hidden">
                  <thead className="bg-cyan-800 text-white">
                    <tr>
                      <th className="p-4 text-center">#</th>
                      <th className="p-4 text-left">Title</th>
                      <th className="p-4 text-left">Location</th>
                      <th className="p-4 text-center">Requester Name</th>
                      <th className="p-4 text-center">Requester Number</th>
                      <th className="p-4 text-center">Credit Points</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-center">Details</th>
                    </tr>
                  </thead>

                  <tbody className="bg-white">
                    {myRequests.map((request, index) => (
                      <tr key={request.id} className="border hover:bg-gray-100 transition">
                        <td className="p-4 text-center">{index + 1}</td>
                        <td className="p-4">{request.title}</td>
                        <td className="p-4">{request.location}</td>
                        <td className="p-4 text-center">{request.requesterId.fullName}</td>
                        <td className="p-4 text-center">{request.requesterId.phoneNumber}</td>
                        <td className="p-4 text-center">{request.creditPoint}</td>
                        <td className="p-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-sm ${
                              request.help === 1
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {request.help === 1 ? "In Progress" : "Done"}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            className="px-3 py-1 rounded-full bg-cyan-600 text-white text-sm"
                            onClick={() => {
                              setSelectedHelp(request);
                              setIsModalOpen(true);
                            }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            myHelps.length === 0 ? (
              <p className="text-center">No Helps found.</p>
            ) : (
              <table className="w-full border-collapse rounded-xl overflow-hidden">
                <thead className="bg-cyan-800 text-white">
                  <tr>
                    <th className="p-4 text-center">#</th>
                    <th className="p-4 text-left">Title</th>
                    <th className="p-4 text-left">Location</th>
                    <th className="p-4 text-center">Helper Name</th>
                    <th className="p-4 text-center">Helper Number</th>
                    <th className="p-4 text-center">Credit Points</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-center">Action</th>
                    <th className="p-4 text-center">Details</th>
                  </tr>
                </thead>

                <tbody className="bg-white">
                  {myHelps.map((help, index) => (
                    <tr key={help.id} className="border hover:bg-gray-100 transition">
                      <td className="p-4 text-center">{index + 1}</td>
                      <td className="p-4">{help.title}</td>
                      <td className="p-4">{help.location}</td>
                      <td className="p-4 text-center">{help.helperId?.fullName || "-"}</td>
                      <td className="p-4 text-center">{help.helperId?.phoneNumber || "-"}</td>
                      <td className="p-4 text-center">{help.creditPoint}</td>

                      <td className="p-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            help.help === 0
                              ? "bg-slate-100 text-slate-700"
                              : help.help === 1
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {help.help === 0 ? "Pending" : help.help === 1 ? "In Progress" : "Done"}
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          disabled={help.help !== 1}
                          className="px-3 py-1 rounded-full bg-green-600 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => {
                            setHelpToConfirm(help);
                            setConfirmModalOpen(true);
                          }}
                        >
                          Done
                        </button>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          className="px-3 py-1 rounded-full bg-cyan-600 text-white text-sm"
                          onClick={() => {
                            setSelectedHelp(help);
                            setIsModalOpen(true);
                          }}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
      <HelpDetailsModal />
      <ConfirmDoneModal />
      <SuccessModal />
    </div>
  );
}

export default Request;
