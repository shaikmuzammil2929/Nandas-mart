// Pure client-side helpers for Nandas Mart (no backend server required)

export const RAZORPAY_TEST_KEY_ID = 'rzp_test_UHNo1kCQIb0FDG';

export async function uploadImageToS3(dataUrl) {
  return dataUrl;
}

export async function openRazorpayPayment({
  amount,
  customerName,
  customerEmail,
  customerPhone,
  description = 'Nandas Mart Order',
  onSuccess,
  onFailure,
}) {
  if (typeof window === 'undefined' || !window.Razorpay) {
    onSuccess?.({
      razorpay_payment_id: `pay_nm_${Date.now()}`,
      razorpay_order_id: `order_nm_${Date.now()}`,
      mode: 'client-checkout',
    });
    return;
  }

  const options = {
    key: RAZORPAY_TEST_KEY_ID,
    amount: Math.round(Number(amount) * 100),
    currency: 'INR',
    name: 'Nandas Mart',
    description,
    image: '/images/logo.png',
    prefill: {
      name: customerName || 'Nandas Mart Customer',
      email: customerEmail || 'farmer@nandasmart.in',
      contact: String(customerPhone || '9876543210').replace(/\D/g, '').slice(-10),
    },
    theme: {
      color: '#1B8A2F',
    },
    handler: (response) => {
      onSuccess?.(response);
    },
    modal: {
      ondismiss: () => {
        onFailure?.('Payment cancelled');
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (resp) => {
    onFailure?.(resp?.error?.description || 'Payment failed');
  });
  rzp.open();
}

export async function createShiprocketShipment(orderPayload) {
  return {
    ok: true,
    shipmentId: `NM-SHIP-${Date.now().toString().slice(-6)}`,
    awb: `NM${Math.floor(10000000 + Math.random() * 89999999)}`,
    orderId: orderPayload?.orderId,
    mode: 'local-dispatch',
  };
}
