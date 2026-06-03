const db = require('./db');

function authIsOwner(req, res) {
    var loginid = ''; 
    var name = 'Guest';
    var login = false;
    var cls = 'NON';
    if (req.session && req.session.is_logined) {
        loginid = req.session.loginid; 
        name = req.session.name;
        login = true;
        cls = req.session.cls;
    }
    return { loginid, name, login, cls };
}
function getFormattedDate() {
    var d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} : ${String(d.getHours()).padStart(2, '0')}시 ${String(d.getMinutes()).padStart(2, '0')}분 ${String(d.getSeconds()).padStart(2, '0')}초`;
}

module.exports = {
    purchasedetail: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        var prodId = req.params.prodId; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = 'SELECT * FROM product WHERE prod_id = ?; '; 

        db.query(sql1 + sql2 + sql3, [prodId], (error, results) => {
            if (error) throw error;

            var context = {
                title: '결제 및 장바구니 화면',
                boardtypes: results[0],    
                codes: results[1],         
                product: results[2][0],    
                body: 'purchaseDetail.ejs', 
                login: login,   
                who: name,      
                cls: cls        
            };

            res.render('mainFrame', context);
        });
    },
    pay_process: (req, res) => {
        const { loginid, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'CST') {
            res.send(`<script>alert("고객 로그인이 필요합니다."); location.href="/auth/login";</script>`);
            return;
        }

        var post = req.body;
        var prodId = post.prod_id;
        var qty = post.qty;

        console.log(`결제 요청 들어옴! 상품번호: ${prodId}, 수량: ${qty}`);

        res.send(`<script>
            alert("상품 번호 ${prodId}번을 ${qty}개 결제합니다! (DB 연결 대기중)"); 
            location.href="/";
        </script>`);
    },
    pay_process: (req, res) => {
        const { loginid, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'CST') {
            res.send(`<script>alert("고객 로그인이 필요합니다."); location.href="/auth/login";</script>`);
            return;
        }

        var post = req.body;
        var prodId = post.prod_id;
        var qty = post.qty;
        var date = getFormattedDate(); 

        var sql = `INSERT INTO purchase (loginid, prod_id, qty, date, cancel) VALUES (?, ?, ?, ?, 'N')`;
        db.query(sql, [loginid, prodId, qty, date], (err, result) => {
            if (err) throw err;
            res.redirect('/purchase'); 
        });
    },

    purchaseview: (req, res) => {
        const { name, login, cls, loginid } = authIsOwner(req, res);

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        
        var sql3 = `
            SELECT pu.purchase_id, pu.qty, pu.date, pu.cancel, pr.name, pr.image, pr.price
            FROM purchase pu 
            JOIN product pr ON pu.prod_id = pr.prod_id 
            WHERE pu.loginid = ? 
            ORDER BY pu.date DESC;
        `; 

        db.query(sql1 + sql2 + sql3, [loginid], (error, results) => {
            if (error) throw error;

            var context = {
                title: 'Purchase List',
                boardtypes: results[0],    
                codes: results[1],         
                purchases: results[2],     
                body: 'purchase.ejs',      
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },

    cancel_process: (req, res) => {
        var purchaseId = req.params.purchaseId;
        var sql = `UPDATE purchase SET cancel = 'Y' WHERE purchase_id = ?`;
        
        db.query(sql, [purchaseId], (err, result) => {
            if (err) throw err;
            res.redirect('/purchase'); 
        });
    },
    cart_process: (req, res) => {
        const { loginid, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'CST') {
            res.send(`<script>alert("고객 로그인이 필요합니다."); location.href="/auth/login";</script>`);
            return;
        }

        var prodId = req.body.prod_id;
        
        var qty = req.body.qty || 1; 
        
        var date = getFormattedDate(); 
        
        db.query('SELECT * FROM cart WHERE loginid = ? AND prod_id = ?', [loginid, prodId], (err, results) => {
            if (err) throw err;

            if (results.length > 0) {
                res.send(`<script>
                    alert("장바구니에 이미 있는 제품입니다.");
                    location.href="/purchase/cart";
                </script>`);
            } else {
                var sql = `INSERT INTO cart (loginid, prod_id, qty, date) VALUES (?, ?, ?, ?)`;
                
                db.query(sql, [loginid, prodId, qty, date], (insertErr, result) => {
                    if (insertErr) throw insertErr;
                    res.redirect('/purchase/cart'); 
                });
            }
        });
    },
    cartview: (req, res) => {
        const { name, login, cls, loginid } = authIsOwner(req, res);

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        
        var sql3 = `
            SELECT c.cart_id, c.date, p.prod_id, p.name, p.image, p.price
            FROM cart c
            JOIN product p ON c.prod_id = p.prod_id
            WHERE c.loginid = ?
            ORDER BY c.date DESC;
        `; 

        db.query(sql1 + sql2 + sql3, [loginid], (error, results) => {
            if (error) throw error;

            var context = {
                title: 'Cart List',
                boardtypes: results[0],    
                codes: results[1],         
                carts: results[2],         
                body: 'cart.ejs',          
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },
    cartdelete_process: (req, res) => {
        var post = req.body;
        var cartIds = post.check; 

        if (typeof cartIds === 'string') cartIds = [cartIds];

        var sql = `DELETE FROM cart WHERE cart_id IN (?)`;
        db.query(sql, [cartIds], (err, result) => {
            if (err) throw err;
            res.redirect('/purchase/cart'); 
        });
    },

    cartpay_process: (req, res) => {
        const { loginid } = authIsOwner(req, res);
        var post = req.body;
        var cartIds = post.check;

        if (typeof cartIds === 'string') cartIds = [cartIds];

        var sql1 = `SELECT prod_id FROM cart WHERE cart_id IN (?)`;
        db.query(sql1, [cartIds], (err, results) => {
            if (err) throw err;

            var date = getFormattedDate();
            
            var values = results.map(row => [loginid, row.prod_id, 1, date, 'N']);

            var sql2 = `INSERT INTO purchase (loginid, prod_id, qty, date, cancel) VALUES ?`;
            db.query(sql2, [values], (err2, result2) => {
                if (err2) throw err2;

                var sql3 = `DELETE FROM cart WHERE cart_id IN (?)`;
                db.query(sql3, [cartIds], (err3, result3) => {
                    if (err3) throw err3;
                    res.redirect('/purchase'); 
                });
            });
        });
    }
};