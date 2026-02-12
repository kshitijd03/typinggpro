import { useState, useEffect } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TrialManagement = () => {
  const [trials, setTrials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [extendDays, setExtendDays] = useState(7);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    loadTrials();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  const loadTrials = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/trial-management`, {
        headers: getAuthHeaders()
      });
      setTrials(response.data);
    } catch (err) {
      console.error("Error loading trials:", err);
      setMessage({ type: "error", text: "Failed to load trial data" });
    } finally {
      setLoading(false);
    }
  };

  const handleTrialAction = async (loginId, action, days = null) => {
    try {
      const payload = {
        login_id: loginId,
        action: action
      };
      
      if (action === "extend_trial" && days) {
        payload.extend_days = parseInt(days);
      }

      await axios.post(`${API}/admin/trial-management`, payload, {
        headers: getAuthHeaders()
      });

      setMessage({ type: "success", text: `Action completed successfully` });
      setShowDialog(false);
      setSelectedUser(null);
      loadTrials();
    } catch (err) {
      console.error("Trial action error:", err);
      setMessage({ type: "error", text: err.response?.data?.detail || "Action failed" });
    }
  };

  const getStatusBadge = (status, isPaid) => {
    if (isPaid) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">PAID</span>;
    }
    if (status === "active") {
      return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">ACTIVE</span>;
    }
    return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">EXPIRED</span>;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString();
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
    <div className="bg-white rounded-lg shadow-lg border-2 border-blue-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Trial & Subscription Management</h2>
        <Button
          onClick={loadTrials}
          variant="outline"
          className="border-blue-500 text-blue-600 hover:bg-blue-50"
        >
          Refresh
        </Button>
      </div>

      {message.text && (
        <div
          data-testid="trial-message"
          className={`mb-4 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 border border-green-300 text-green-700"
              : "bg-red-50 border border-red-300 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="text-center text-gray-600 py-8">Loading trial data...</p>
      ) : trials.length === 0 ? (
        <p className="text-center text-gray-600 py-8">No users found</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold">Login ID</TableHead>
                <TableHead className="font-bold">User Name</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Trial Start</TableHead>
                <TableHead className="font-bold">Trial End</TableHead>
                <TableHead className="font-bold">Days Left</TableHead>
                <TableHead className="font-bold">Payment Date</TableHead>
                <TableHead className="font-bold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trials.map((trial) => (
                <TableRow key={trial.login_id}>
                  <TableCell className="font-medium">{trial.login_id}</TableCell>
                  <TableCell>{trial.user_name}</TableCell>
                  <TableCell>{getStatusBadge(trial.status, trial.isPaid)}</TableCell>
                  <TableCell>{formatDate(trial.trialStartDate)}</TableCell>
                  <TableCell>{formatDate(trial.trialEndDate)}</TableCell>
                  <TableCell>
                    {trial.isPaid ? "∞" : trial.daysRemaining > 0 ? trial.daysRemaining : 0}
                  </TableCell>
                  <TableCell>{formatDate(trial.paymentDate)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end flex-wrap">
                      {!trial.isPaid && (
                        <>
                          <Button
                            data-testid={`reset-trial-${trial.login_id}`}
                            onClick={() => handleTrialAction(trial.login_id, "reset_trial")}
                            size="sm"
                            className="bg-yellow-600 hover:bg-yellow-700 text-white"
                          >
                            Reset Trial
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                data-testid={`extend-trial-${trial.login_id}`}
                                onClick={() => setSelectedUser(trial.login_id)}
                                size="sm"
                                variant="outline"
                                className="border-blue-500 text-blue-600 hover:bg-blue-50"
                              >
                                Extend Trial
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Extend Trial</DialogTitle>
                                <DialogDescription>
                                  Extend trial for user: {trial.login_id}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 mt-4">
                                <div>
                                  <Label>Extend by (days)</Label>
                                  <Select
                                    value={extendDays.toString()}
                                    onValueChange={(val) => setExtendDays(parseInt(val))}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="1">1 day</SelectItem>
                                      <SelectItem value="3">3 days</SelectItem>
                                      <SelectItem value="7">7 days</SelectItem>
                                      <SelectItem value="14">14 days</SelectItem>
                                      <SelectItem value="30">30 days</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button
                                  onClick={() => handleTrialAction(trial.login_id, "extend_trial", extendDays)}
                                  className="w-full bg-blue-600 hover:bg-blue-700"
                                >
                                  Extend Trial
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </>
                      )}
                      <Button
                        data-testid={`mark-paid-${trial.login_id}`}
                        onClick={() => handleTrialAction(trial.login_id, "mark_paid")}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        disabled={trial.isPaid}
                      >
                        {trial.isPaid ? "Already Paid" : "Mark as Paid"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default TrialManagement;
