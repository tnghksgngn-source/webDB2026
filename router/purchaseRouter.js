const express = require('express');
const router = express.Router();
const purchase = require('../lib/purchase'); 

router.get('/detail/:prodId', (req, res) => {
    purchase.purchasedetail(req, res);
});
router.post('/pay_process', (req, res) => {
    purchase.pay_process(req, res);
});
router.get('/', (req, res) => {
    purchase.purchaseview(req, res);
});
router.get('/cancel/:purchaseId', (req, res) => {
    purchase.cancel_process(req, res);
});
router.post('/cart_process', (req, res) => {
    purchase.cart_process(req, res);
});
router.get('/cart', (req, res) => {
    purchase.cartview(req, res);
});

router.post('/cartdelete_process', (req, res) => {
    purchase.cartdelete_process(req, res);
});

router.post('/cartpay_process', (req, res) => {
    purchase.cartpay_process(req, res);
});

router.post('/create_process', (req, res) => {
    purchase.cart_process(req, res);
});
module.exports = router;