import Navbar from "../components/Navbar";

function Profile() {
    return (
        <div>
            <Navbar />
            <div className="flex flex-col items-center justify-center h-screen">
                <h1 className="text-3xl font-bold mb-4">Welcome to Profile</h1>
                <p className="text-gray-600">This is the Profile page.</p>
            </div>
        </div>
    );
}

export default Profile;