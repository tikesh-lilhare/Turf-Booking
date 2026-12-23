import { useState } from 'react';
import { paymentService } from '../services/paymentService';

export const useRazorpay = () => {
    const [loading, setLoading] = useState(false);

    const openCheckout = async (bookingId, onSuccess, onError) => {
        setLoading(true);
        try {
            // 1. Create order on backend
            const response = await paymentService.createOrder(bookingId);
            const orderData = response.data; // PaymentOrderResponseDTO

            // 2. Initialize Razorpay options
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || orderData.keyId,
                amount: orderData.amount * 100, // already in paise from backend, wait, in backend we used BigDecimal for dto, wait actually DTO returns exact amount and order returns amount. Let's multiply by 100 here 
                // to be safe if backend didn't. Wait, the backend returns the actual amount (e.g. 500.00), Razorpay needs paise. So amount * 100.
                currency: orderData.currency,
                name: 'TurfBook',
                description: 'Turf Booking Payment',
                order_id: orderData.razorpayOrderId,
                handler: async (response) => {
                    try {
                        // 3. Verify payment on backend
                        await paymentService.verifyPayment({
                            bookingId: bookingId,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature
                        });
                        if (onSuccess) onSuccess();
                    } catch (err) {
                        console.error('Payment verification failed:', err);
                        if (onError) onError(err);
                    }
                },
                prefill: {
                    name: 'Test User', // you can pass actual user details here
                    email: 'test@example.com',
                    contact: '9999999999'
                },
                theme: {
                    color: '#22c55e'
                },
                modal: {
                    ondismiss: function() {
                        if (onError) onError(new Error("Payment window closed"));
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                console.error('Payment failed', response.error);
                if(onError) onError(response.error);
            });
            rzp.open();

        } catch (error) {
            console.error('Failed to initiate payment:', error);
            if(onError) onError(error);
        } finally {
            setLoading(false);
        }
    };

    return { openCheckout, loading };
};
