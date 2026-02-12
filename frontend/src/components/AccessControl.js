import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/App";
import PaymentRequired from "@/components/PaymentRequired";

const AccessControl = ({ children }) => {
  const [trialStatus, setTrialStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName');

  useEffect(() => {
    checkTrialStatus();
  }, []);

  const checkTrialStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/auth/trial-status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setTrialStatus(response.data);
      
      if (response.data.status === "expired" && !response.data.isPaid) {
        setShowPayment(true);
      }
      
      setLoading(false);
    } catch (err) {
      console.error("Error checking trial status:", err);
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/");
      }
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const orderResponse = await axios.post(
        `${API}/payment/create-order`,
        { amount: 99900 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const options = {
        key: orderResponse.data.key_id,
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        name: "Typing Practice Software",
        description: "Lifetime Access",
        order_id: orderResponse.data.order_id,
        handler: async function (response) {
          try {
            const verifyResponse = await axios.post(
              `${API}/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (verifyResponse.data.success) {
              alert("Payment successful! Your account has been activated.");
              setShowPayment(false);
              checkTrialStatus();
            }
          } catch (error) {
            console.error("Payment verification failed:", error);
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: userName
        },
        theme: {
          color: "#2563eb"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Error initiating payment:", error);
      alert("Failed to initiate payment. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="bg-white p-8 rounded-lg shadow-xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Checking access...</p>
          </div>
        </div>
      </div>
    );
  }

  if (showPayment) {
    return (
      <PaymentRequired
        trialStatus={trialStatus}
        onPayment={handlePayment}
        userName={userName}
      />
    );
  }

  return children({ trialStatus });
};

export default AccessControl;
