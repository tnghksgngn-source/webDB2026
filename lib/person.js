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
        var sql2 = 'SELECT * FROM person;';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'person.ejs', 
                boardtypes: results[0], 
                persons: results[1]    
            };
            res.render('mainFrame', context);
        });
    },

    create: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        db.query('SELECT * FROM boardtype', (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'personCU.ejs', 
                mode: 'create',
                boardtypes: results 
            };
            res.render('mainFrame', context);
        });
    },

    create_process: (req, res) => {
        const post = req.body;
        const sql = 'INSERT INTO person (loginid, password, name, mf, address, tel, birth, class) VALUES(?, ?, ?, ?, ?, ?, ?, ?)';
        const params = [
            sanitizeHtml(post.loginid),
            sanitizeHtml(post.password),
            sanitizeHtml(post.name),
            sanitizeHtml(post.mf),
            sanitizeHtml(post.address),
            sanitizeHtml(post.tel),
            sanitizeHtml(post.birth),
            sanitizeHtml(post.class)
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/person/view'); 
        });
    },

    update: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        const loginid = req.params.loginid; 

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM person WHERE loginid = ?;';

        db.query(sql1 + sql2, [loginid], (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'personCU.ejs',
                boardtypes: results[0], 
                person: results[1][0],  
                mode: 'update'
            };
            res.render('mainFrame', context);
        });
    },

    update_process: (req, res) => {
        const post = req.body;
        const sql = 'UPDATE person SET password=?, name=?, mf=?, address=?, tel=?, birth=?, class=? WHERE loginid=?';
        const params = [
            sanitizeHtml(post.password),
            sanitizeHtml(post.name),
            sanitizeHtml(post.mf),
            sanitizeHtml(post.address),
            sanitizeHtml(post.tel),
            sanitizeHtml(post.birth),
            sanitizeHtml(post.class),
            sanitizeHtml(post.loginid) 
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/person/view');
        });
    },

    delete_process: (req, res) => {
        const loginid = req.params.loginid;
        
        db.query('DELETE FROM person WHERE loginid = ?', [loginid], (error, result) => {
            if (error) throw error;
            res.redirect('/person/view');
        });
    }
};