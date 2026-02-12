# Razorpay Integration Setup Guide

## Step 1: Create Razorpay Account

1. **Go to Razorpay Website**
   - Visit: https://razorpay.com/
   - Click "Sign Up" button

2. **Register Your Account**
   - Enter business details
   - Verify email address
   - Complete KYC (for production, test mode works immediately)

## Step 2: Get API Keys

1. **Login to Razorpay Dashboard**
   - Go to: https://dashboard.razorpay.com/

2. **Navigate to Settings**
   - Click on "Settings" in left sidebar
   - Select "API Keys"

3. **Generate Test Keys** (for testing)
   - Click "Generate Test Keys" button
   - You'll get:
     - **Key ID**: Starts with `rzp_test_`
     - **Key Secret**: Keep this confidential

4. **Generate Live Keys** (for production - after KYC)
   - Complete KYC verification
   - Click "Generate Live Keys"
   - You'll get:
     - **Key ID**: Starts with `rzp_live_`
     - **Key Secret**: Keep this confidential

## Step 3: Add Keys to Your Application

### Backend Configuration

1. **Edit Backend Environment File**
   ```bash
   nano /app/backend/.env
   ```

2. **Add Your Razorpay Keys**
   ```env
   # For Testing (use test keys)
   RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID_HERE
   RAZORPAY_KEY_SECRET=YOUR_SECRET_KEY_HERE

   # For Production (use live keys after KYC)
   RAZORPAY_KEY_ID=rzp_live_YOUR_KEY_ID_HERE
   RAZORPAY_KEY_SECRET=YOUR_SECRET_KEY_HERE
   ```

3. **Restart Backend**
   ```bash
   sudo supervisorctl restart backend
   ```

## Step 4: Test Payment Integration

### Test Mode Payment

1. **Use Test Keys** (rzp_test_...)
2. **Test Card Details** (Razorpay provides these):
   - **Card Number**: 4111 1111 1111 1111
   - **CVV**: Any 3 digits (e.g., 123)
   - **Expiry**: Any future date (e.g., 12/25)
   - **Cardholder Name**: Any name

3. **Test UPI**:
   - UPI ID: success@razorpay
   - This will simulate successful payment

4. **Test Different Scenarios**:
   - Success: Use `success@razorpay`
   - Failure: Use `failure@razorpay`

### Live Mode Payment

1. **Complete KYC Verification**
   - Submit business documents
   - Bank account details
   - ID proofs

2. **Use Live Keys** (rzp_live_...)
3. **Real payments** will be processed
4. **Settlement**: Funds settle to your bank account (T+2 days)

## Step 5: Webhook Configuration (Optional but Recommended)

1. **Go to Webhooks Section**
   - Dashboard → Settings → Webhooks

2. **Add Webhook URL**
   - URL: `https://your-domain.com/api/payment/webhook`
   - Events: Select `payment.captured`, `payment.failed`

3. **Webhook Secret**
   - Copy the webhook secret
   - Add to `.env` file:
     ```env
     RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
     ```

## Current Setup Status

✅ **Razorpay SDK Installed**: Backend has razorpay==2.0.0
✅ **Payment Creation Endpoint**: `/api/payment/create-order`
✅ **Payment Verification**: `/api/payment/verify` with signature check
✅ **Frontend Integration**: Razorpay checkout script loaded
✅ **Payment UI**: "Upgrade Now" button in trial banner
✅ **Amount**: ₹999 (99900 paise)

## Payment Flow

1. **User clicks "Upgrade Now - ₹999"** (in yellow trial banner)
2. **Backend creates Razorpay order** with ₹999 amount
3. **Razorpay checkout opens** (popup modal)
4. **User completes payment** (Card/UPI/Net Banking)
5. **Payment verification** happens on backend
6. **User account upgraded** to paid status
7. **Trial restrictions removed** immediately

## Testing Checklist

- [ ] Test keys added to `/app/backend/.env`
- [ ] Backend restarted
- [ ] Login as regular user
- [ ] See yellow trial banner with "Upgrade Now - ₹999"
- [ ] Click "Upgrade Now"
- [ ] Razorpay checkout opens
- [ ] Use test card: 4111 1111 1111 1111
- [ ] Payment completes successfully
- [ ] User sees "Payment successful" message
- [ ] Page reloads, trial banner disappears
- [ ] Full access granted

## Important Notes

### Security
- **Never commit API keys** to version control
- Keep `.env` file private
- Use test keys for development
- Use live keys only in production

### Pricing
- **Transaction Fee**: 2% per transaction
- **No setup fee**
- **No annual maintenance**

### Support
- **Razorpay Support**: support@razorpay.com
- **Documentation**: https://razorpay.com/docs/

## Troubleshooting

### Payment Not Working
1. Check if keys are correct in `.env`
2. Verify backend is restarted
3. Check browser console for errors
4. Ensure Razorpay script is loaded

### "Invalid key_id" Error
- You're using wrong key format
- Test keys must start with `rzp_test_`
- Live keys must start with `rzp_live_`

### Payment Success but User Not Upgraded
- Check backend logs: `tail -f /var/log/supervisor/backend.err.log`
- Verify signature verification is passing
- Check `user_trials.json` file updated

## Production Deployment

Before going live:
1. Complete KYC on Razorpay
2. Replace test keys with live keys
3. Test with small amounts first
4. Set up webhook for reliability
5. Monitor first few transactions
6. Have support email ready

---

**Current Configuration File**: `/app/backend/.env`

**Replace placeholder keys with your actual Razorpay keys!**
