import { Button } from "@/components/ui/button";

const PaymentRequired = ({ trialStatus, onPayment, userName }) => {
  const PLAN_PRICE = 999; // ₹999 for full access

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white p-10 rounded-2xl shadow-2xl border-4 border-red-300 max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-4xl font-bold text-red-600 mb-3">Trial Expired</h2>
          <p className="text-xl text-gray-700">Hello, {userName}</p>
          <p className="text-gray-600 mt-2">Your 7-day trial has ended. Activate your account to continue.</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-xl border-2 border-blue-200 mb-6">
          <h3 className="text-2xl font-bold text-blue-700 mb-4 text-center">Activate Full Access</h3>
          <div className="text-center mb-6">
            <p className="text-gray-600 mb-2">One-time payment</p>
            <p className="text-5xl font-bold text-blue-600">₹{PLAN_PRICE}</p>
            <p className="text-sm text-gray-500 mt-2">Lifetime access to all features</p>
          </div>

          <div className="space-y-3 text-gray-700 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Unlimited typing tests</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>All practice modes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Multiple student support</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Progress tracking</span>
            </div>
          </div>

          <Button
            data-testid="activate-account-button"
            onClick={onPayment}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-xl font-bold rounded-lg shadow-lg"
          >
            Pay Now - Activate Account
          </Button>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">Secure payment via Razorpay</p>
            <p className="text-xs text-gray-500">UPI, Cards, Net Banking accepted</p>
          </div>
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>Need help? Contact your institute administrator</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentRequired;
