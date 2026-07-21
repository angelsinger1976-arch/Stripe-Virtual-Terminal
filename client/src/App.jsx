import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Alert, Card, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import './App.css';

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/completion`,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("An unexpected error occurred.");
    }

    setIsProcessing(false);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <PaymentElement />
      <Button disabled={isProcessing || !stripe || !elements} type="submit" className="w-100 mt-3">
        {isProcessing ? "Processing..." : "Pay"}
      </Button>
      {message && <Alert variant="danger" className="mt-3">{message}</Alert>}
    </Form>
  );
};


function App() {
  const [stripePromise, setStripePromise] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [amount, setAmount] = useState(1000); // amount in cents
  const [currency, setCurrency] = useState('usd');
  const [error, setError] = useState('');
  const [loadingConfig, setLoadingConfig] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:3001/api/config')
      .then(res => {
        const { publishableKey } = res.data;
        setStripePromise(loadStripe(publishableKey));
        setLoadingConfig(false);
      })
      .catch(err => {
        console.error("Failed to fetch Stripe config", err);
        setError("Could not connect to the server to get Stripe configuration.");
        setLoadingConfig(false);
      });
  }, []);

  const createPaymentIntent = async () => {
    try {
      setError('');
      const response = await axios.post('http://localhost:3001/api/create-payment-intent', {
        amount,
        currency,
      });
      setClientSecret(response.data.clientSecret);
    } catch (err) {
      console.error("Payment Intent Error:", err);
      const errorMsg = err.response?.data?.error || "Failed to create payment intent.";
      setError(errorMsg);
      setClientSecret('');
    }
  };

  const renderContent = () => {
    if (loadingConfig) {
      return <div className="text-center"><Spinner animation="border" /> <p>Loading...</p></div>;
    }
    if (error) {
      return <Alert variant="danger">{error}</Alert>;
    }
    if (!clientSecret) {
      return (
        <Card>
          <Card.Body>
            <Card.Title>New Payment</Card.Title>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Amount</Form.Label>
                <Form.Control
                  type="number"
                  value={amount / 100}
                  onChange={(e) => setAmount(Math.round(Number(e.target.value) * 100))}
                  placeholder="Enter amount"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Currency</Form.Label>
                <Form.Control
                  as="select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="usd">USD</option>
                  <option value="eur">EUR</option>
                  <option value="gbp">GBP</option>
                </Form.Control>
              </Form.Group>
              <Button variant="primary" onClick={createPaymentIntent} className="w-100">
                Proceed to Payment
              </Button>
            </Form>
          </Card.Body>
        </Card>
      );
    }
    if (stripePromise && clientSecret) {
      return (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm />
        </Elements>
      );
    }
    return null;
  }

  return (
    <Container>
      <div className="terminal-container">
        <h1 className="mb-4 text-center">Stripe Virtual Terminal</h1>
        {renderContent()}
      </div>
    </Container>
  );
}

export default App;