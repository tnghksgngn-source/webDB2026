const db = require('./db');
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
    home: (req, res) => {
        var isLogined = req.session.is_logined || false;
        var userName = req.session.name || 'Guest';
        var userCls = req.session.cls || 'NON';

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM product;';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            var context = {
                title: 'Gachon Shop 홈',
                who: userName,
                login: isLogined,
                cls: userCls,
                body: 'product.ejs', 
                boardtypes: results[0], 
                products: results[1]    
            };
            
            res.render('mainFrame', context);
        });
    },
};