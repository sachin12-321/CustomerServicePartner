const Razorpay = require('razorpay');
const env = require('./env');

let razorpayInstance = null;

if (env.features.razorpayEnabled) {
  razorpayInstance = new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });
}

module.exports = {
  razorpay: razorpayInstance,
  isRazorpayEnabled: env.features.razorpayEnabled,
};
