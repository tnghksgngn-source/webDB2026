// lib/anal.js
const db = require('./db2'); 
const auth = require('./auth'); 

module.exports = {
    customeranal: (req, res) => {
        var authStatus = auth.authIsOwner(req, res);

        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if(err) throw err;

            const sql = `
                SELECT address, 
                       ROUND(( count(*) / ( select count(*) from person )) * 100, 2) as rate 
                FROM person 
                GROUP BY address
            `;

            db.query(sql, (err, results) => {
                if (err) throw err;

                const context = {
                    body: 'customerAnal.ejs',
                    percentage: results, 
                    login: authStatus.login,
                    cls: authStatus.cls,
                    who: authStatus.name,
                    boardtypes: boardtypes 
                };
                res.render('mainFrame', context);
            });
        });
    }
};