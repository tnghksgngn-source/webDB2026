const express = require('express');
const router = express.Router(); 
const topic = require('../lib/topic');
const multer = require('multer'); 

const upload = multer({
    storage: multer.diskStorage({ 
        destination: function (req, file, cb) { 
            cb(null, 'public/images'); 
        },
        filename: function (req, file, cb) {
            var newFileName = Buffer.from(file.originalname, "latin1").toString("utf-8");
            cb(null, newFileName);
        }
    }),
});

router.get('/', (req, res) => { topic.home(req, res); });
router.get('/page/:pageId', (req, res) => { topic.page(req, res); });

router.get('/login', (req, res) => { topic.login(req, res); });
router.post('/login_process', (req, res) => { topic.login_process(req, res); });
router.get('/logout_process', (req, res) => { topic.logout_process(req, res); });

router.get('/create', (req, res) => { topic.create(req, res); });
router.post('/create_process', (req, res) => { topic.create_process(req, res); });

router.get('/update/:pageId', (req, res) => { topic.update(req, res); });
router.post('/update_process', (req, res) => { topic.update_process(req, res); });
router.get('/delete/:pageId', (req, res) => { topic.delete_process(req, res); });

router.get('/category/:categ', (req, res) => { topic.categoryview(req, res); });
router.get('/upload', (req, res) => { topic.upload(req, res); });
router.post('/upload_process', upload.single('uploadFile'), (req, res) => {
    var file = '/image/' + req.file.filename; 
    res.send(`
        <h1>Image Upload Successfully</h1>
        <a href="/">Back</a>
        <p><img src="${file}" alt="image 출력"/></p>
    `);
    console.log(file);
});






router.get('/', (req, res) => { topic.home(req, res); }); 
router.get('/category/:categ', (req, res) => { topic.categoryview(req, res); }); 
router.post('/search', (req, res) => { topic.search(req, res); }); 
router.get('/detail/:prodId', (req, res) => {
    topic.detail(req, res);
});

router.get('/purchase/detail/:prodId', (req, res) => {
    topic.purchaseDetail(req, res); 
});
router.get('/cartview', (req, res) => {
    topic.cartview(req, res); 
});
router.get('/cartupdate/:cartId', (req, res) => {
    topic.cartupdate(req, res);
});
router.post('/cartupdate_process', (req, res) => {
    topic.cartupdate_process(req, res);
});

router.get('/cartdelete/:cartId', (req, res) => {
    topic.cartdelete(req, res);
});

router.get('/purchaseview', (req, res) => {
    topic.purchaseview(req, res);
});
router.get('/purchaseupdate/:purchaseId', (req, res) => {
    topic.purchaseupdate(req, res);
});

router.post('/purchaseupdate_process', (req, res) => {
    topic.purchaseupdate_process(req, res);
});

router.get('/purchasedelete/:purchaseId', (req, res) => {
    topic.purchasedelete(req, res);
});
module.exports = router;