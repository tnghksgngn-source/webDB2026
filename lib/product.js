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
    
    view: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM product;';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'product.ejs', 
                boardtypes: results[0], 
                products: results[1]    
            };
            res.render('mainFrame', context);
        });
    },

    
    create: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code;';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'productCU.ejs',
                mode: 'create',
                boardtypes: results[0], 
                codes: results[1]       
            };
            res.render('mainFrame', context);
        });
    },

    
    create_process: (req, res) => {
        const post = req.body;
        
        const imageFile = req.file ? req.file.filename : '';

        const sql = 'INSERT INTO product (main_id, sub_id, name, price, stock, brand, supplier, image) VALUES(?, ?, ?, ?, ?, ?, ?, ?)';
        const params = [
            sanitizeHtml(post.main_id),
            sanitizeHtml(post.sub_id),
            sanitizeHtml(post.name),
            sanitizeHtml(post.price),
            sanitizeHtml(post.stock),
            sanitizeHtml(post.brand),
            sanitizeHtml(post.supplier),
            imageFile 
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/product/view');
        });
    },


    update: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        const prodid = req.params.prodid; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM product WHERE prod_id = ?; ';
        var sql3 = 'SELECT * FROM code;';

        db.query(sql1 + sql2 + sql3, [prodid], (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'productCU.ejs',
                mode: 'update',
                boardtypes: results[0], 
                product: results[1][0], 
                codes: results[2]      
            };
            res.render('mainFrame', context);
        });
    },


    update_process: (req, res) => {
        const post = req.body;
        let sql, params;

        
        if (req.file) {
            
            sql = 'UPDATE product SET main_id=?, sub_id=?, name=?, price=?, stock=?, brand=?, supplier=?, image=? WHERE prod_id=?';
            params = [
                sanitizeHtml(post.main_id),
                sanitizeHtml(post.sub_id),
                sanitizeHtml(post.name),
                sanitizeHtml(post.price),
                sanitizeHtml(post.stock),
                sanitizeHtml(post.brand),
                sanitizeHtml(post.supplier),
                req.file.filename,  
                post.prod_id        
            ];
        } else {
            
            sql = 'UPDATE product SET main_id=?, sub_id=?, name=?, price=?, stock=?, brand=?, supplier=? WHERE prod_id=?';
            params = [
                sanitizeHtml(post.main_id),
                sanitizeHtml(post.sub_id),
                sanitizeHtml(post.name),
                sanitizeHtml(post.price),
                sanitizeHtml(post.stock),
                sanitizeHtml(post.brand),
                sanitizeHtml(post.supplier),
                post.prod_id
            ];
        }

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/product/view');
        });
    },

    
    delete_process: (req, res) => {
        const prodid = req.params.prodid;
        db.query('DELETE FROM product WHERE prod_id = ?', [prodid], (error, result) => {
            if (error) throw error;
            res.redirect('/product/view');
        });
    }
};