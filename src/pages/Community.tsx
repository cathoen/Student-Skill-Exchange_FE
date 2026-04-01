import { useEffect, useState } from "react";
import { stompClient } from "../utils/websocket";
import Navbar from "../components/Navbar";

interface RequestType {
  id: number;
  title: string;
  description: string;
  categoryName: string;
  requesterName: string;
  location: string;
  help: number;
  creditPoint: number;
}

interface CategoryType {
  id: number;
  name: string;
}

function Community() {
  const [requests, setRequests] = useState<RequestType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [minCredit, setMinCredit] = useState<number | "">("");
  const [maxCredit, setMaxCredit] = useState<number | "">("");
  const [selectedRequest, setSelectedRequest] = useState<RequestType | null>(
    null
  );
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [creditError, setCreditError] = useState<string>("");
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: "",
    description: "",
    categoryId: "",
    location: "",
    creditPoint: "",
  });

  const baseUrl = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    stompClient.onConnect = () => {
      stompClient.subscribe("/topic/requests", (message) => {
        const newRequest = JSON.parse(message.body);

        setRequests((prev) => {
          // hindari duplikat
          if (prev.some((r) => r.id === newRequest.id)) return prev;
          return [newRequest, ...prev];
        });
      });

      stompClient.subscribe("/topic/requests/delete", (message) => {
        const deletedId = Number(message.body);
        setRequests((prev) => prev.filter((r) => r.id !== deletedId));
      });
    };

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, []);

  useEffect(() => {
    fetch(`${baseUrl}/api/categories`)
      .then((res) => res.json())
      .then((data: CategoryType[]) => setCategories(data))
      .catch((err) => console.error("Error fetching categories:", err));
  }, [baseUrl]);

  useEffect(() => {
    fetchRequests(selectedCategory, minCredit, maxCredit);
  }, [selectedCategory, minCredit, maxCredit]);

  useEffect(() => {
    if (minCredit !== "" && maxCredit !== "" && minCredit > maxCredit) {
      setCreditError("Min credit must not be greater than max credit.");
    } else {
      setCreditError("");
    }
  }, [minCredit, maxCredit]);

  const fetchRequests = (
    category?: string,
    min?: number | "",
    max?: number | ""
  ) => {
    const params = new URLSearchParams();

    if (category && category !== "All") params.append("category", category);
    if (min !== "" && min !== undefined)
      params.append("minCredit", String(min));
    if (max !== "" && max !== undefined)
      params.append("maxCredit", String(max));

    const userId = localStorage.getItem("userId");
    if (userId) params.append("excludeRequesterId", userId);

    fetch(`${baseUrl}/api/requests?${params.toString()}`)
      .then((res) => res.json())
      .then((data: RequestType[]) => setRequests(data))
      .catch((err) => console.error("Error fetching requests:", err));
  };

  const handleAddRequest = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not logged in");

      const response = await fetch(`${baseUrl}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newRequest.title,
          description: newRequest.description,
          categoryId: Number(newRequest.categoryId),
          location: newRequest.location,
          creditPoint: Number(newRequest.creditPoint),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to create request");
      }

      setShowAddModal(false);
      setNewRequest({
        title: "",
        description: "",
        categoryId: "",
        location: "",
        creditPoint: "",
      });

      setSuccessMessage("Request created successfully!");
      setSuccessModalOpen(true);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleOfferHelp = async (requestId: number) => {
    setShowConfirmModal(false);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not logged in");

      const baseUrl = import.meta.env.VITE_BASE_URL;

      const response = await fetch(
        `${baseUrl}/api/requests/${requestId}/offer-help`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to offer help");
      }

      const data = await response.json();
      console.log("Offer help response:", data);

      setSuccessMessage("Help offered successfully");
      setSuccessModalOpen(true);
    } catch (err: any) {
      alert(err.message);
    }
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
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <label htmlFor="category" className="font-medium">
              Filter by Category:
            </label>
            <select
              id="category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border-cyan-700 border text-cyan-700 py-2 px-4 rounded-lg focus:outline-none"
            >
              <option value="All">All</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            <div>
              <div className="flex items-center space-x-2">
                <label className="font-medium">Credit Points:</label>
                <input
                  type="number"
                  placeholder="Min"
                  value={minCredit}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < 0) return;
                    setMinCredit(
                      e.target.value === "" ? "" : Number(e.target.value)
                    );
                  }}
                  className="border-cyan-700 border text-cyan-700 py-2 px-2 rounded-lg focus:outline-none w-20"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxCredit}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < 0) return;
                    setMaxCredit(
                      e.target.value === "" ? "" : Number(e.target.value)
                    );
                  }}
                  className="border-cyan-700 border text-cyan-700 py-2 px-2 rounded-lg focus:outline-none w-20"
                />
              </div>
            </div>
            {creditError && (
              <p className="text-red-600 text-sm mt-2">{creditError}</p>
            )}
            <button
              onClick={() => {
                setSelectedCategory("All");
                setMinCredit("");
                setMaxCredit("");
              }}
              className="border border-cyan-700 text-cyan-700 px-3 py-2 rounded-lg hover:bg-cyan-700 hover:text-white"
            >
              Clear Filters
            </button>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-cyan-700 text-white py-2 px-4 font-medium rounded-lg"
          >
            + Add Request
          </button>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          {requests.length === 0 ? (
            <p className="text-cyan-800 col-span-3 text-center text-lg mt-8">
              No request found.
            </p>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="card border-2 border-gray-300 rounded-lg p-4 flex flex-col justify-between"
              >
                <div>
                  <h2 className="font-semibold text-2xl mb-2 pb-2 border-b-2 border-gray-300">
                    {request.title}
                  </h2>
                  <p className="text-md">{request.description}</p>
                </div>

                <div className="flex justify-between items-center mt-2">
                  <div>
                    <p className="text-md">Category: {request.categoryName}</p>
                    <p className="text-md">
                      Credit Points: {request.creditPoint}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="border-cyan-700 border-2 text-cyan-700 py-1 px-4 mt-2 font-bold rounded-3xl hover:bg-cyan-700 hover:text-white"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {selectedRequest && (
        <div
          data-testid="details-modal"
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-[500px] p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedRequest(null)}
              className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-xl"
            >
              ✕
            </button>
            <h2 className="text-2xl font-semibold mb-4 border-b pb-2">
              {selectedRequest.title}
            </h2>
            <p className="mb-2">
              <span className="font-medium">Requester:</span>{" "}
              {selectedRequest.requesterName}
            </p>
            <p className="mb-2">
              <span className="font-medium">Description:</span>{" "}
              {selectedRequest.description}
            </p>
            <p className="mb-2">
              <span className="font-medium">Location:</span>{" "}
              {selectedRequest.location}
            </p>
            <p className="mb-2">
              <span className="font-medium">Category:</span>{" "}
              {selectedRequest.categoryName}
            </p>
            <p className="mb-4">
              <span className="font-medium">Credit Points:</span>{" "}
              {selectedRequest.creditPoint}
            </p>
            <div className="flex justify-end items-center">
              <button
                onClick={() => setShowConfirmModal(true)}
                className="bg-cyan-700 text-white py-2 px-4 rounded-lg font-medium hover:bg-cyan-800"
              >
                Offer Help
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="bg-white p-6 rounded-lg shadow-lg w-[400px] text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold mb-4">Are you sure?</h2>
            <p className="text-gray-600 mb-6">
              Do you really want to offer help for this request?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="border border-gray-400 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleOfferHelp(selectedRequest!.id)}
                className="bg-cyan-700 text-white px-4 py-2 rounded-lg hover:bg-cyan-800"
              >
                Yes, I'm sure
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-[500px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-semibold mb-4">Add New Request</h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Title"
                value={newRequest.title}
                onChange={(e) =>
                  setNewRequest({ ...newRequest, title: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              />

              <textarea
                placeholder="Description"
                value={newRequest.description}
                onChange={(e) =>
                  setNewRequest({ ...newRequest, description: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              />

              <select
                value={newRequest.categoryId}
                onChange={(e) =>
                  setNewRequest({ ...newRequest, categoryId: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Location"
                value={newRequest.location}
                onChange={(e) =>
                  setNewRequest({ ...newRequest, location: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              />

              <input
                type="number"
                placeholder="Credit Point"
                value={newRequest.creditPoint}
                min={1}
                onChange={(e) =>
                  setNewRequest({ ...newRequest, creditPoint: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="border px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleAddRequest}
                className="bg-cyan-700 text-white px-4 py-2 rounded-lg"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <SuccessModal />
    </div>
  );
}

export default Community;
