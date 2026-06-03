var db = require('./db');
var sanitizeHtml = require('sanitize-html');

function authIsOwner(req, res) {
    var name = 'Guest';
    var login = false;
    var cls = 'NON';
    if (req.session.is_logined) {
        name = req.session.name;
        login = true;
        cls = req.session.cls;
    }
    return { name, login, cls };
}

module.exports = {
    authIsOwner,
    login: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; ';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                body: 'login.ejs',
                cls: cls,
                boardtypes: results[0],
                codes: results[1]      
            };
            req.app.render('mainFrame', context, (err, html) => {
                res.end(html);
            });
        });
    },

    login_process: (req, res) => {
        const post = req.body;
        console.log("1. 화면에서 넘어온 데이터:", post);
        const sntzedLoginid = sanitizeHtml(post.loginid);
        const sntzedPassword = sanitizeHtml(post.password);

        const sql = 'SELECT name, class, loginid FROM person WHERE loginid = ? AND password = ?';
        db.query(sql, [sntzedLoginid, sntzedPassword], (error, results) => {
            if (error) { throw error; }
            console.log("2. DB 검색 결과:", results);

            if (results.length > 0) {
                req.session.is_logined = true;
                req.session.loginid = results[0].loginid;
                req.session.name = results[0].name;
                req.session.cls = results[0].class;
                
                req.session.save(() => {
                    res.redirect('/');
                });
            } else {
                req.session.is_logined = false;
                req.session.name = 'Guest';
                req.session.cls = 'NON';
                req.session.save(() => {
                    res.redirect('/');
                });
            }
        });
    },

    logout_process: (req, res) => {
        req.session.destroy((err) => {
            if (err) { console.error(err); }
            res.redirect('/'); 
        });
    },categoryview: (req, res) => {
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
    },register_process: (req, res) => {
        var post = req.body;
        
        var loginid = post.loginid;
        var password = post.password;
        var name = post.name;
        var address = post.address;
        var tel = post.tel;
        var birth = post.birth;
        var cls = 'CST'; 

        db.query('SELECT * FROM person WHERE loginid = ?', [loginid], (err, results) => {
            if (err) throw err;
            
            if (results.length > 0) {
                res.send(`<script>alert("이미 사용 중인 아이디입니다. 다른 아이디를 입력해주세요."); history.back();</script>`);
            } else {
                var sql = 'INSERT INTO person (loginid, password, name, address, tel, birth, class) VALUES (?, ?, ?, ?, ?, ?, ?)';
                
                db.query(sql, [loginid, password, name, address, tel, birth, cls], (error, result) => {
                    if (error) throw error;
                    
                    res.send(`<script>alert("회원가입이 성공적으로 완료되었습니다s! 로그인해 주세요."); location.href="/auth/login";</script>`);
                });
            }
        });
    },
    register: (req, res) => {
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            var context = {
                title: '회원가입',
                boardtypes: results[0],    
                codes: results[1],         
                body: 'register.ejs',      
                login: false,              
                loginid: '',
                who: '비회원',
                cls: 'GST'                 
            };

            res.render('mainFrame', context);
        });
    },
};