// Pure client-side order & media helpers for Nandas Mart

export async function uploadImageToS3(dataUrl) {
  return dataUrl;
}

export async function openRazorpayPayment({ onSuccess }) {
  onSuccess?.({
    payment_id: `NM-PAY-${Date.now().toString().slice(-6)}`,
    method: 'Cash on Delivery / UPI',
  });
}

export async function createShiprocketShipment(orderPayload) {
  return {
    ok: true,
    shipmentId: `NM-DISP-${Date.now().toString().slice(-6)}`,
    orderId: orderPayload?.orderId,
  };
}
