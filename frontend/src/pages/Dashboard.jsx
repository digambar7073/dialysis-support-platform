import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { createOrder, verifyPayment } from '../services/api';

export default function Dashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSubscribe = async (plan) => {
    const { data } = await createOrder(plan);
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: data.amount,
      currency: data.currency,
      order_id: data.order_id,
      name: 'Dialysis Support',
      description: `${plan} Plan Subscription`,
      handler: async (response) => {
        await verifyPayment({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
        alert('Subscription activated!');
        navigate('/chat');
      },
    };
    new window.Razorpay(options).open();
  };

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>Services</h2>
        <button onClick={logout}>Logout</button>
      </div>
      <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
        <div style={{ border: '1px solid #ccc', padding: 20, flex: 1 }}>
          <h3>Basic - ₹999/mo</h3>
          <p>Chat support with nurses for dialysis machine troubleshooting</p>
          <button onClick={() => handleSubscribe('basic')}>Subscribe</button>
        </div>
        <div style={{ border: '1px solid #ccc', padding: 20, flex: 1 }}>
          <h3>Premium - ₹2999/mo</h3>
          <p>Priority omnichannel support + video consultations</p>
          <button onClick={() => handleSubscribe('premium')}>Subscribe</button>
        </div>
      </div>
      <button onClick={() => navigate('/chat')} style={{ marginTop: 20 }}>Go to Chat</button>
    </div>
  );
}
