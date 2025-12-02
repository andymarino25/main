const express = require('express');
const path = require('path');
const Stripe = require('stripe');

const app = express();
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));
app.use(express.json());

const products = {
  horizon: { name: 'Horizon Forbidden West', amount: 6999 },
  spiderman2: { name: 'Marvel\'s Spider-Man 2', amount: 6999 },
  helldivers2: { name: 'Helldivers 2', amount: 3999 },
  seaofstars: { name: 'Sea of Stars', amount: 3499 },
  gowr: { name: 'God of War Ragnarök', amount: 4899 },
  returnal: { name: 'Returnal', amount: 4199 },
  re4: { name: 'Resident Evil 4', amount: 4499 },
  gotdc: { name: 'Ghost of Tsushima Director\'s Cut', amount: 4549 }
};

app.post('/create-checkout-session', async (req, res) => {
  if (!stripe) {
    return res.status(500).json({ error: 'Stripe not configured. Set STRIPE_SECRET_KEY.' });
  }

  const { productId, quantity = 1 } = req.body || {};
  const product = products[productId];

  if (!product) {
    return res.status(400).json({ error: 'Unknown product.' });
  }

  try {
    const baseUrl = req.headers.origin || `http://localhost:${PORT}`;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: product.name },
            unit_amount: product.amount
          },
          quantity
        }
      ],
      success_url: `${baseUrl}?success=true`,
      cancel_url: `${baseUrl}?cancelled=true`
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error('Stripe checkout error', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`zGames server running at http://localhost:${PORT}`);
});
