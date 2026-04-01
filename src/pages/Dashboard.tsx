import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { BellIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";

interface Notification {
  id: number;
  message: string;
  createdAt: string;
}


function Dashboard() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotif, setShowNotif] = useState(false);
  const navigate = useNavigate();
  const stats = [
    { label: "Active Students", value: 245 },
    { label: "Skills Shared", value: 38 },
    { label: "Requests Completed", value: 512 },
  ];

  const popularSkills = [
    "Web Development",
    "UI/UX Design",
    "Data Analysis",
    "Public Speaking",
    "Mobile App Development",
  ];

  const latestRequests = [
    {
      id: 1,
      title: "Need help with React Hooks",
      requester: "Student A",
      reward: 10,
    },
    {
      id: 2,
      title: "Looking for SQL Tutor",
      requester: "Student B",
      reward: 15,
    },
    {
      id: 3,
      title: "Figma Design Review",
      requester: "Student C",
      reward: 8,
    },
  ];

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:8080/api/notifications", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch notifications");
        }
        return res.json();
      })
      .then((data: Notification[]) => {
        setNotifications(Array.isArray(data) ? data : []);
      })
      .catch(() => setNotifications([]));

    // websocket client
    const socket = new SockJS("http://localhost:8080/ws");
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
    });

    stompClient.onConnect = () => {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.sub;

      stompClient.subscribe(`/topic/notifications/${userId}`, (msg) => {
        const notification = JSON.parse(msg.body);
        setNotifications((prev) => [notification, ...prev]);
      });
    };

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [token]);

  return (
    <div>
      <Navbar />

      <div className="relative min-h-screen pt-16">
        <button
          aria-label="notifications"
          onClick={() => setShowNotif(!showNotif)}
          className="fixed z-50 top-4 right-6 bg-cyan-600 text-white px-4 py-2 rounded-full shadow hover:bg-cyan-700"
        >
          <BellIcon className="w-6 h-6 text-white" />
        </button>

        {showNotif && (
          <div className="fixed top-16 right-6 w-80 bg-white shadow-lg rounded-lg p-4 z-50">
            <h3 className="font-semibold mb-2">Notifications</h3>

            {notifications.length === 0 ? (
              <p className="text-sm text-gray-500">No notifications</p>
            ) : (
              <ul className="max-h-60 overflow-y-auto">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className="border-b py-2 text-sm last:border-none"
                  >
                    <p className="font-medium">{n.message}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(n.createdAt).toLocaleTimeString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="bg-gray-50 min-h-screen">
          <section className="bg-cyan-600 text-white py-20 text-center">
            <h1 className="text-4xl font-bold mb-4">
              Student Skill Exchange Platform
            </h1>
            <p className="max-w-2xl mx-auto text-lg">
              Share your skills, help other students, and earn credit points
              through collaboration.
            </p>
          </section>

          <section className="py-12 px-6 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              {stats.map((s) => (
                <div key={s.label} className="bg-white p-6 rounded-lg shadow">
                  <p className="text-3xl font-bold text-cyan-600">{s.value}</p>
                  <p className="text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="py-12 px-6 bg-white">
            <h2 className="text-2xl font-bold text-center mb-8">
              How To Gain Credit Points
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              <div className="text-center">
                <h3 className="font-semibold mb-2">1. Help Others</h3>
                <p className="text-gray-600">
                  Help others in need of your skills.
                </p>
              </div>

              <div className="text-center">
                <h3 className="font-semibold mb-2">2. Join Events</h3>
                <p className="text-gray-600">
                  Join events to learn new skills and make new friends.
                </p>
              </div>

              <div className="text-center">
                <h3 className="font-semibold mb-2">3. Rating Events</h3>
                <p className="text-gray-600">
                  Rate events based on your experience.
                </p>
              </div>
            </div>
          </section>

          <section className="py-12 px-6 max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center">
              Popular Skills
            </h2>

            <div className="flex flex-wrap justify-center gap-3">
              {popularSkills.map((skill) => (
                <span
                  key={skill}
                  className="bg-cyan-100 text-cyan-700 px-4 py-2 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="py-12 px-6 bg-white">
            <h2 className="text-2xl font-bold mb-6 text-center">
              Latest Requests
            </h2>

            <div className="max-w-4xl mx-auto space-y-4">
              {latestRequests.map((r) => (
                <div
                  key={r.id}
                  className="border rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <h3 className="font-medium">{r.title}</h3>
                    <p className="text-sm text-gray-500">
                      Requested by {r.requester}
                    </p>
                  </div>
                  <span className="text-cyan-600 font-semibold">
                    {r.reward} pts
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="py-16 text-center bg-cyan-600 text-white">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Exchange Skills?
            </h2>
            <p className="mb-6">
              Join the community and start collaborating today.
            </p>
            <button onClick={() => navigate("/community")} className="bg-white text-cyan-600 px-8 py-3 rounded-lg font-semibold">
              Get Started
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
