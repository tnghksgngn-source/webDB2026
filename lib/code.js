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
        var sql2 = 'SELECT * FROM code;';

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'code.ejs',
                boardtypes: results[0], 
                codes: results[1]       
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
                body: 'codeCU.ejs', 
                mode: 'create',
                boardtypes: results 
            };
            res.render('mainFrame', context);
        });
    },

    create_process: (req, res) => {
        const post = req.body;
        const sql = 'INSERT INTO code (main_id, sub_id, main_name, sub_name, start, end) VALUES(?, ?, ?, ?, ?, ?)';
        const params = [
            sanitizeHtml(post.main_id),
            sanitizeHtml(post.sub_id),
            sanitizeHtml(post.main_name),
            sanitizeHtml(post.sub_name),
            sanitizeHtml(post.start),
            sanitizeHtml(post.end)
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/code/view');
        });
    },

    update: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        const { main, sub, start, end } = req.params;

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?;';

        db.query(sql1 + sql2, [main, sub, start, end], (error, results) => {
            if (error) throw error;

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'codeCU.ejs',
                boardtypes: results[0], 
                code: results[1][0],    
                mode: 'update'
            };
            res.render('mainFrame', context);
        });
    },

    update_process: (req, res) => {
        const post = req.body;
        const sql = 'UPDATE code SET main_name=?, sub_name=? WHERE main_id=? AND sub_id=? AND start=? AND end=?';
        const params = [
            sanitizeHtml(post.main_name),
            sanitizeHtml(post.sub_name),
            sanitizeHtml(post.main_id),
            sanitizeHtml(post.sub_id),
            sanitizeHtml(post.start),
            sanitizeHtml(post.end)
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/code/view');
        });
    },

    delete_process: (req, res) => {
        const { main, sub, start, end } = req.params;
        db.query('DELETE FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?', [main, sub, start, end], (error, result) => {
            if (error) throw error;
            res.redirect('/code/view');
        });
    }
};