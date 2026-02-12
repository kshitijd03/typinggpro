import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import TrialManagement from "@/components/TrialManagement";
import PracticeContentManager from "@/components/PracticeContentManager";
import LoginLogs from "@/components/LoginLogs";
import BonusButtonSettings from "@/components/BonusButtonSettings";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({ 
    login_id: "", 
    password: "", 
    user_name: "",
    institute_tagline: "",
    contact_number: ""
  });
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  useEffect(() => {
    loadUsers();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/users`, {
        headers: getAuthHeaders()
      });
      setUsers(response.data);
    } catch (err) {
      console.error("Error loading users:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async () => {
    if (!newUser.login_id || !newUser.password || !newUser.user_name) {
      setMessage({ type: "error", text: "Login ID, Password and User Name are required" });
      return;
    }

    try {
      await axios.post(`${API}/admin/users`, newUser, {
        headers: getAuthHeaders()
      });
      setMessage({ type: "success", text: "User added successfully with 7-day trial" });
      setNewUser({ 
        login_id: "", 
        password: "", 
        user_name: "",
        institute_tagline: "",
        contact_number: ""
      });
      setShowAddDialog(false);
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Failed to add user" });
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword) {
      setMessage({ type: "error", text: "Password cannot be empty" });
      return;
    }

    try {
      await axios.put(
        `${API}/admin/users/${selectedUser}/reset-password`,
        { new_password: newPassword },
        { headers: getAuthHeaders() }
      );
      setMessage({ type: "success", text: "Password reset successfully" });
      setNewPassword("");
      setShowResetDialog(false);
      setSelectedUser(null);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Failed to reset password" });
    }
  };

  const handleDeleteUser = async (loginId) => {
    if (!window.confirm(`Are you sure you want to delete user: ${loginId}?`)) {
      return;
    }

    try {
      await axios.delete(`${API}/admin/users/${loginId}`, {
        headers: getAuthHeaders()
      });
      setMessage({ type: "success", text: "User deleted successfully" });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Failed to delete user" });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ type: "", text: "" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Header */}
      <div className="bg-white shadow-md border-b-2 border-blue-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">Admin Dashboard</h1>
            <p className="text-gray-600 text-sm">User Management Portal</p>
          </div>
          <Button
            data-testid="admin-logout-button"
            onClick={handleLogout}
            variant="outline"
            className="border-blue-500 text-blue-600 hover:bg-blue-50"
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Message Display */}
        {message.text && (
          <div
            data-testid="admin-message"
            className={`mb-6 p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 border border-green-300 text-green-700"
                : "bg-red-50 border border-red-300 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Add User Button */}
        <div className="mb-6">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button
                data-testid="add-user-button"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Add New User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Login ID</Label>
                  <Input
                    data-testid="new-login-id"
                    value={newUser.login_id}
                    onChange={(e) => setNewUser({ ...newUser, login_id: e.target.value })}
                    placeholder="Enter login ID"
                  />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input
                    data-testid="new-password"
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Enter password"
                  />
                </div>
                <div>
                  <Label>User Name</Label>
                  <Input
                    data-testid="new-user-name"
                    value={newUser.user_name}
                    onChange={(e) => setNewUser({ ...newUser, user_name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Label>Institute Tagline (Optional)</Label>
                  <Input
                    data-testid="new-institute-tagline"
                    value={newUser.institute_tagline}
                    onChange={(e) => setNewUser({ ...newUser, institute_tagline: e.target.value })}
                    placeholder="e.g., Excellence in IT Training"
                  />
                </div>
                <div>
                  <Label>Contact Number (Optional)</Label>
                  <Input
                    data-testid="new-contact-number"
                    value={newUser.contact_number}
                    onChange={(e) => setNewUser({ ...newUser, contact_number: e.target.value })}
                    placeholder="e.g., +91 9876543210"
                  />
                </div>
                <Button
                  data-testid="submit-add-user"
                  onClick={handleAddUser}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Add User (with 7-day trial)
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Trial Management Section */}
        <div className="mb-8">
          <TrialManagement />
        </div>

        {/* Practice Content Manager Section */}
        <div className="mb-8">
          <PracticeContentManager />
        </div>

        {/* Bonus Button Settings Section */}
        <div className="mb-8">
          <BonusButtonSettings />
        </div>

        {/* Login Logs Section */}
        <div className="mb-8">
          <LoginLogs />
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-lg border-2 border-blue-200">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">All Users</h2>
            {loading ? (
              <p className="text-center text-gray-600 py-8">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="text-center text-gray-600 py-8">No users found</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-bold">Login ID</TableHead>
                    <TableHead className="font-bold">User Name</TableHead>
                    <TableHead className="font-bold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.login_id}>
                      <TableCell data-testid={`user-login-${user.login_id}`} className="font-medium">
                        {user.login_id}
                      </TableCell>
                      <TableCell data-testid={`user-name-${user.login_id}`}>{user.user_name}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Dialog open={showResetDialog && selectedUser === user.login_id} onOpenChange={(open) => {
                          setShowResetDialog(open);
                          if (!open) setSelectedUser(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              data-testid={`reset-password-${user.login_id}`}
                              onClick={() => setSelectedUser(user.login_id)}
                              variant="outline"
                              size="sm"
                              className="border-blue-500 text-blue-600 hover:bg-blue-50"
                            >
                              Reset Password
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Reset Password</DialogTitle>
                              <DialogDescription>
                                Reset password for user: {user.login_id}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 mt-4">
                              <div>
                                <Label>New Password</Label>
                                <Input
                                  data-testid="reset-password-input"
                                  type="password"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  placeholder="Enter new password"
                                />
                              </div>
                              <Button
                                data-testid="submit-reset-password"
                                onClick={handleResetPassword}
                                className="w-full bg-blue-600 hover:bg-blue-700"
                              >
                                Reset Password
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          data-testid={`delete-user-${user.login_id}`}
                          onClick={() => handleDeleteUser(user.login_id)}
                          variant="outline"
                          size="sm"
                          className="border-red-500 text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
