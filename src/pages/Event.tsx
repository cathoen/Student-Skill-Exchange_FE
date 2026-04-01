import { useState } from "react";
import Navbar from "../components/Navbar";

function Event() {
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleJoin = async (requestId: number) => {
    setShowConfirmModal(false);

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("User not logged in");

      const baseUrl = import.meta.env.VITE_BASE_URL;

      const response = await fetch(`${baseUrl}/api/requests/${requestId}/offer-help`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to join event");
      }

      const data = await response.json();
      console.log("Join event response:", data);

      setSuccessMessage("Event joined successfully");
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
        <div className="grid grid-cols-3 gap-4">
          <div className="border-2 border-gray-300 rounded-lg p-4">
            <h1 className="font-bold text-2xl text-center">Event Name</h1>
            <p className="pb-4 pt-2">
              Lorem ipsum dolor sit amet consectetur, adipisicing elit. Ex enim
              maxime, autem perspiciatis soluta hic obcaecati cumque
              voluptatibus quo id quos voluptates, fugit natus. Eligendi ab
              culpa aspernatur maiores numquam!
            </p>
            <p className="text-sm">Date: 21/05/2025</p>
            <p className="text-sm">Time: 13:00 - 17:30</p>
            <p className="text-sm">Location: Abcdef 201</p>
            <p className="text-sm">Rating: 4.5/5</p>
            <div className="flex items-center justify-end">
              <button onClick={() => setShowConfirmModal(true)} className="border-cyan-700 border-2 text-cyan-700 py-1 px-4 mt-2 font-bold rounded-3xl hover:bg-cyan-700 hover:text-white">
                Join
              </button>
            </div>
          </div>
        </div>
      </div>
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
              Do you really want to join this event?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="border border-gray-400 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                // onClick={() => handleOfferHelp(selectedRequest!.id)}
                onClick={() => handleJoin(1)}
                className="bg-cyan-700 text-white px-4 py-2 rounded-lg hover:bg-cyan-800"
              >
                Yes, I'm sure
              </button>
            </div>
          </div>
        </div>
      )}

      <SuccessModal />
    </div>
  );
}

export default Event;