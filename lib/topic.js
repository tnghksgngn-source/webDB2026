const db = require('./db2'); 
const qs = require('querystring'); 
const cookie = require('cookie');
const sanitizeHtml = require('sanitize-html'); 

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

function authStatusUI(req, res) {
    var login = '<a href="/login">login</a>';
    if (authIsOwner(req, res)) {
        login = '<a href="/logout_process">egoing</a>';
    }
    return login;
}

module.exports = {
    home: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res); 
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; ';
        var sql3 = 'SELECT * FROM product; '; 

        db.query(sql1 + sql2 + sql3, (error, results) => {
            if (error) throw error; 

            var context = {
                title: 'GCShop 메인 화면',
                boardtypes: results[0], 
                codes: results[1],      
                products: results[2],   
                body: 'product.ejs',    
                login: login, 
                who: name, 
                cls: cls 
            };
            
            res.render('mainFrame', context);
        });
    },

    page: (req, res) => {
        var id = req.params.pageId;
        
        var sql = `
            SELECT * FROM boardtype; 
            SELECT * FROM topic; 
            SELECT topic.id AS topic_id, topic.title, topic.descript, topic.author_id, author.name 
            FROM topic LEFT JOIN author ON topic.author_id = author.id WHERE topic.id = ?;
            SELECT * FROM code;
        `;
        
        db.query(sql, [id], (error, results) => {
            if (error) throw error;
            
            var boardtypes = results[0];
            var topics = results[1];
            var topic = results[2]; 
            var codes = results[3]; 

            var m = `<a href="/create">create</a>&nbsp;
                     <a href="/update/${topic[0].topic_id}">update</a>&nbsp;&nbsp;
                     <a href="/delete/${topic[0].topic_id}" onclick='return confirm("정말로 삭제하시겠습니까?")'>delete</a>`;
            
            var sanitizedTitle = sanitizeHtml(topic[0].title);
            var sanitizedDescription = sanitizeHtml(topic[0].descript);
            var sanitizedName = sanitizeHtml(topic[0].name); 

            var b = `<h2>${sanitizedTitle}</h2>
                     <p>${sanitizedDescription}</p>
                     <p><b>by ${sanitizedName}</b></p>`;
                     
            var context = { 
                boardtypes: boardtypes, 
                list: topics, 
                codes: codes,       
                menu: m, 
                body: b, 
                title: sanitizedTitle,
                login: authStatusUI(req, res) 
            };
            res.render('mainFrame', context);
        });
    },

    create: (req, res) => {
        if (authIsOwner(req, res) === false) {
            return res.send(`<script>alert("Login required!"); location.href="/";</script>`);
        }
        
        var sql = `SELECT * FROM boardtype; SELECT * FROM topic; SELECT * FROM author; SELECT * FROM code;`;
        
        db.query(sql, (error, results) => {
            if (error) throw error;
            
            var boardtypes = results[0];
            var topics = results[1];
            var authors = results[2];
            var codes = results[3]; 

            var tag = '';
            for (var i = 0; i < authors.length; i++) {
                tag += `<option value="${authors[i].id}">${authors[i].name}</option>`;
            }

            var b = `
            <form action="/create_process" method="post">
                <p><input type="text" name="title" placeholder="title"></p>
                <p><textarea name="description" placeholder="description"></textarea></p>
                <p><select name="author">${tag}</select></p>
                <p><input type="submit"></p>
            </form>`;
            
            var context = { 
                boardtypes: boardtypes, 
                list: topics, 
                codes: codes,       
                menu: '<a href="/create">create</a>', 
                body: b, 
                title: 'WEB - Create',
                login: authStatusUI(req, res) 
            };
            res.render('mainFrame', context);
        });
    },

    create_process: (req, res) => {
        var body = '';
        req.on('data', (data) => { body += data; });
        req.on('end', () => {
            var post = qs.parse(body);
            db.query(`INSERT INTO topic (title, descript, created, author_id) VALUES(?, ?, NOW(), ?)`, 
                [post.title, post.description, post.author], 
                (error, result) => {
                    if (error) throw error;
                    res.redirect(`/page/${result.insertId}`);
                }
            ); 
        });
    },

    update: (req, res) => {
        var id = req.params.pageId;
        if (authIsOwner(req, res) === false) {
            return res.send(`<script>alert("Login required!"); location.href="/";</script>`);
        }
        
        var sql = `
            SELECT * FROM boardtype; 
            SELECT * FROM topic; 
            SELECT topic.id AS topic_id, topic.title, topic.descript, topic.author_id, author.name 
            FROM topic LEFT JOIN author ON topic.author_id = author.id WHERE topic.id = ?; 
            SELECT * FROM author;
            SELECT * FROM code;
        `;
        
        db.query(sql, [id], (error, results) => {
            if (error) throw error;
            
            var boardtypes = results[0];
            var topics = results[1];
            var topic = results[2];
            var authors = results[3];
            var codes = results[4]; 

            var tag = '';
            for (var i = 0; i < authors.length; i++) {
                var selected = (authors[i].id === topic[0].author_id) ? ' selected' : '';
                tag += `<option value="${authors[i].id}"${selected}>${authors[i].name}</option>`;
            }

            var m = `<a href="/create">create</a> <a href="/update/${topic[0].topic_id}">update</a>`;
            var b = `
            <form action="/update_process" method="post">
                <input type="hidden" name="id" value="${topic[0].topic_id}">
                <p><input type="text" name="title" value="${sanitizeHtml(topic[0].title)}"></p>
                <p><textarea name="description">${sanitizeHtml(topic[0].descript)}</textarea></p>
                <p><select name="author">${tag}</select></p>
                <p><input type="submit" value="수정하기"></p>
            </form>`;
            
            var context = { 
                boardtypes: boardtypes, 
                list: topics, 
                codes: codes,       
                menu: m, 
                body: b, 
                title: `${topic[0].title} - Update`,
                login: authStatusUI(req, res) 
            };
            res.render('mainFrame', context);
        }); 
    },
    
    delete_process: (req, res) => {
        if (authIsOwner(req, res) === false) {
            return res.send(`<script>alert("Login required!"); location.href="/";</script>`);
        }
        var id = req.params.pageId;
        db.query('delete from topic where id = ?', [id], (error, result) => {
            if (error) throw error;
            res.redirect('/'); 
        });
    },

    update_process: (req, res) => {
        var body = '';
        req.on('data', (data) => { body += data; });
        req.on('end', () => {
            var post = qs.parse(body);
            db.query(`UPDATE topic SET title = ?, descript = ?, author_id = ? WHERE id = ?`, 
                [post.title, post.description, post.author, post.id], 
                (error, result) => {
                    if (error) throw error;
                    res.redirect(`/page/${post.id}`);
                }
            );
        });
    },

    login: (req, res) => {
        var sql = 'SELECT * FROM boardtype; SELECT * FROM topic; SELECT * FROM code;';
        
        db.query(sql, (error, results) => {
            if (error) throw error;
            
            var boardtypes = results[0];
            var topics = results[1];
            var codes = results[2]; 


            var context = { 
                boardtypes: boardtypes, 
                list: topics, 
                codes: codes,       
                menu: '<a href="/create">create</a>', 
                body: 'login.ejs', 
                title: 'WEB - Login',
                login: authStatusUI(req, res)
            };
            res.render('mainFrame', context);
        });
    },

    login_process: (req, res) => {
        var body = '';
        req.on('data', (data) => { body += data; });
        req.on('end', () => {
            var post = qs.parse(body);
            
            var sql = `SELECT * FROM person WHERE loginid = ? AND password = ?`;
            
            db.query(sql, [post.email, post.password], (error, results) => {
                if (error) throw error;
                
                if (results.length > 0) {
                    req.session.is_logined = true;
                    req.session.name = results[0].name;  
                    req.session.cls = results[0].class;   
                    
                    req.session.save(() => {
                        res.redirect('/');
                    });
                } else {
                    res.send(`<script>alert("로그인 정보가 틀렸습니다."); history.back();</script>`);
                }
            });
        });
    },
    logout_process: (req, res) => {
        if (req.session) {
            req.session.destroy(() => {
                res.redirect('/');
            });
        } else {
            res.redirect('/');
        }
    },
    
    upload: (req, res) => {
        var context = {
            login: '',
            boardtypes: [],
            codes: [] 
        };
        req.app.render('uploadtest', context, (err, html) => {
            res.end(html);
        });
    },

    categoryview: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);

        var sntzedCateg = sanitizeHtml(req.params.categ);
        var mainId = sntzedCateg.substring(0, 4); 
        var subId  = sntzedCateg.substring(4, 8); 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = 'SELECT * FROM product WHERE main_id = ? AND sub_id = ?; '; 

        db.query(sql1 + sql2 + sql3, [mainId, subId], (error, results) => {
            if (error) throw error;

            var context = {
                title: 'Category 상품 목록',
                boardtypes: results[0],    
                codes: results[1],         
                products: results[2],      
                body: 'product.ejs',       
                login: login,   
                who: name,      
                cls: cls        
            };

            res.render('mainFrame', context);
        });
    },
    search: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        var searchKeyword = req.body.search; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = `
            SELECT * FROM product 
            WHERE name LIKE ? OR brand LIKE ? OR supplier LIKE ?;
        `; 
        
        var keywordForSQL = '%' + searchKeyword + '%';

        db.query(sql1 + sql2 + sql3, [keywordForSQL, keywordForSQL, keywordForSQL], (error, results) => {
            if (error) throw error;

            var context = {
                title: `'${searchKeyword}' 검색 결과`,
                boardtypes: results[0],    
                codes: results[1],         
                products: results[2],      
                body: 'product.ejs',       
                login: login,   
                who: name,      
                cls: cls       
            };

            res.render('mainFrame', context);
        });
    },
    detail: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        var prodId = req.params.prodId; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = 'SELECT * FROM product WHERE prod_id = ?; '; 

        db.query(sql1 + sql2 + sql3, [prodId], (error, results) => {
            if (error) throw error;

            var context = {
                title: '상품 상세 정보',
                boardtypes: results[0],    
                codes: results[1],         
                product: results[2][0],    
                body: 'productDetail.ejs', 
                login: login,   
                who: name,      
                cls: cls        
            };

            res.render('mainFrame', context);
        });
    },
    purchaseDetail: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        var prodId = req.params.prodId; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = 'SELECT * FROM product WHERE prod_id = ?; '; 

        db.query(sql1 + sql2 + sql3, [prodId], (error, results) => {
            if (error) throw error;

            var context = {
                title: '구매 상세 화면',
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
    cartview: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근할 수 있습니다."); location.href="/";</script>`);
            return;
        }

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        
        var sql3 = `
            SELECT c.cart_id, c.loginid, pe.name AS customer_name, c.prod_id, pr.name AS product_name, c.date
            FROM cart c
            JOIN person pe ON c.loginid = pe.loginid
            JOIN product pr ON c.prod_id = pr.prod_id
            ORDER BY c.date DESC;
        `;

        db.query(sql1 + sql2 + sql3, (error, results) => {
            if (error) throw error;

            var context = {
                title: 'Cart RUD',
                boardtypes: results[0],    
                codes: results[1],         
                carts: results[2],        
                body: 'cartView.ejs',     
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },
    cartupdate: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근할 수 있습니다."); location.href="/";</script>`);
            return;
        }

        var cartId = req.params.cartId;
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = 'SELECT * FROM cart WHERE cart_id = ?; '; 
        var sql4 = "SELECT loginid, name FROM person WHERE class = 'CST'; "; 
        var sql5 = 'SELECT prod_id, name FROM product; '; 

        db.query(sql1 + sql2 + sql3 + sql4 + sql5, [cartId], (error, results) => {
            if (error) throw error;

            var context = {
                title: 'cart 테이블 수정',
                boardtypes: results[0],    
                codes: results[1],         
                cart: results[2][0],       
                persons: results[3],       
                products: results[4],      
                body: 'cartU.ejs',         
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },

    cartupdate_process: (req, res) => {
        var post = req.body;
        var cartId = post.cart_id;
        var loginid = post.loginid; 
        var prodId = post.prod_id;  

        var sql = 'UPDATE cart SET loginid = ?, prod_id = ? WHERE cart_id = ?';
        db.query(sql, [loginid, prodId, cartId], (err, result) => {
            if (err) throw err;
            res.redirect('/cartview'); 
        });
    },
    cartdelete: (req, res) => {
        var cartId = req.params.cartId;
        var sql = 'DELETE FROM cart WHERE cart_id = ?';
        db.query(sql, [cartId], (err, result) => {
            if (err) throw err;
            res.redirect('/cartview');
        });
    },

    purchaseview: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근할 수 있습니다."); location.href="/";</script>`);
            return;
        }

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        
        var sql3 = `
            SELECT 
                pu.purchase_id, 
                pu.loginid, 
                IFNULL(pe.name, '알수없음') AS customer_name, 
                pu.prod_id, 
                IFNULL(pr.name, '삭제된상품') AS product_name, 
                pu.date, 
                IFNULL(pr.price, 0) AS product_price,
                pu.qty,
                pu.payYN,
                pu.cancel
            FROM purchase pu
            LEFT JOIN person pe ON pu.loginid = pe.loginid
            LEFT JOIN product pr ON pu.prod_id = pr.prod_id
            ORDER BY pu.date DESC;
        `;

        db.query(sql1 + sql2 + sql3, (error, results) => {
            if (error) throw error;

            var context = {
                title: 'purchase RUD',
                boardtypes: results[0],    
                codes: results[1],         
                purchases: results[2],     
                body: 'purchaseView.ejs',  
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },
    purchaseupdate: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (!login || cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근할 수 있습니다."); location.href="/";</script>`);
            return;
        }

        var purchaseId = req.params.purchaseId;
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 
        var sql3 = `
            SELECT pu.*, pr.price AS product_price 
            FROM purchase pu 
            LEFT JOIN product pr ON pu.prod_id = pr.prod_id 
            WHERE pu.purchase_id = ?; 
        `;
        var sql4 = "SELECT loginid, name FROM person WHERE class = 'CST'; "; 
        var sql5 = 'SELECT prod_id, name FROM product; '; 

        db.query(sql1 + sql2 + sql3 + sql4 + sql5, [purchaseId], (error, results) => {
            if (error) throw error;

            var context = {
                title: '구매 내역 수정',
                boardtypes: results[0],    
                codes: results[1],         
                purchase: results[2][0],   
                persons: results[3],       
                products: results[4],      
                body: 'purchaseU.ejs',     
                login: login,   
                who: name,      
                cls: cls        
            };
            res.render('mainFrame', context);
        });
    },

    purchaseupdate_process: (req, res) => {
        var post = req.body;
        var purchaseId = post.purchase_id;
        var loginid = post.loginid;
        var prodId = post.prod_id;
        var qty = post.qty;
        var payYN = post.payYN;
        var cancel = post.cancel;

        var sql = 'UPDATE purchase SET loginid = ?, prod_id = ?, qty = ?, payYN = ?, cancel = ? WHERE purchase_id = ?';
        db.query(sql, [loginid, prodId, qty, payYN, cancel, purchaseId], (err, result) => {
            if (err) throw err;
            res.redirect('/purchaseview'); 
        });
    },
    purchasedelete: (req, res) => {
        var purchaseId = req.params.purchaseId;
        
        var sql = 'DELETE FROM purchase WHERE purchase_id = ?';
        
        db.query(sql, [purchaseId], (err, result) => {
            if (err) throw err;
            
            res.redirect('/purchaseview'); 
        });
    }

    
};