
const db = require('./db2'); 
const auth = require('./auth'); 

const DB_NAME = 'webdb2026'; 

module.exports = {
    
    tableManage: (req, res) => {
        var authStatus = auth.authIsOwner(req, res); 
        
        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if (err) throw err;

            const sql = `
                SELECT TABLE_NAME as table_name, TABLE_COMMENT as table_comment 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE table_schema = ?
            `;
            
            db.query(sql, [DB_NAME], (err, tables) => {
                if (err) throw err;
                
                const context = {
                    body: 'tableManage.ejs',
                    tables: tables,
                    login: authStatus.login,
                    who: authStatus.name,
                    cls: authStatus.cls,
                    boardtypes: boardtypes 
                };
                res.render('mainFrame', context);
            });
        });
    },

    tableView: (req, res) => {
        var authStatus = auth.authIsOwner(req, res); 
        const tableName = req.params.tableName;
        
        // 2. 게시판 목록 꺼내오기
        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if (err) throw err;

            const columnSql = `
                SELECT COLUMN_NAME as columnName, COLUMN_COMMENT as columnComment
                FROM information_schema.columns 
                WHERE table_schema = ? AND table_name = ?
                ORDER BY ORDINAL_POSITION
            `;
            
            db.query(columnSql, [DB_NAME, tableName], (err, columns) => {
                if (err) throw err;
                
                const dataSql = `SELECT * FROM ??`; 
                
                db.query(dataSql, [tableName], (err, rows) => {
                    if (err) throw err;
                    
                    const context = {
                        body: 'tableView.ejs',
                        tableName: tableName,
                        columns: columns,
                        rows: rows,
                        login: authStatus.login,
                        who: authStatus.name,
                        cls: authStatus.cls,
                        boardtypes: boardtypes 
                    };
                    res.render('mainFrame', context);
                });
            });
        });
    },

   
    tableCreate: (req, res) => {
        var authStatus = auth.authIsOwner(req, res); 
        const tableName = req.params.tableName;

        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if (err) throw err;

            const columnSql = `
                SELECT COLUMN_NAME as columnName, COLUMN_COMMENT as columnComment
                FROM information_schema.columns 
                WHERE table_schema = ? AND table_name = ?
                ORDER BY ORDINAL_POSITION
            `;
            db.query(columnSql, [DB_NAME, tableName], (err, columns) => {
                if (err) throw err;
                const context = {
                    body: 'tableCreate.ejs',
                    tableName: tableName,
                    columns: columns,
                    login: authStatus.login,
                    who: authStatus.name,
                    cls: authStatus.cls,
                    boardtypes: boardtypes 
                };
                res.render('mainFrame', context);
            });
        });
    },

   
    tableCreateProcess: (req, res) => {
        const tableName = req.body.tableName;
        delete req.body.tableName; 

        const sql = `INSERT INTO ?? SET ?`;
        db.query(sql, [tableName, req.body], (err, result) => {
            if (err) throw err;
            res.redirect(`/table/view/${tableName}`); 
        });
    },

 
    tableUpdate: (req, res) => {
        var authStatus = auth.authIsOwner(req, res); 
        const { tableName, pkValue } = req.params;
        
        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if (err) throw err;

            const columnSql = `SELECT COLUMN_NAME as columnName, COLUMN_COMMENT as columnComment FROM information_schema.columns WHERE table_schema = ? AND table_name = ? ORDER BY ORDINAL_POSITION`;
            db.query(columnSql, [DB_NAME, tableName], (err, columns) => {
                if (err) throw err;
                
                const pkName = columns[0].columnName; 
                const dataSql = `SELECT * FROM ?? WHERE ?? = ?`;
                
                db.query(dataSql, [tableName, pkName, pkValue], (err, rows) => {
                    if (err) throw err;
                    const context = {
                        body: 'tableUpdate.ejs',
                        tableName: tableName,
                        columns: columns,
                        row: rows[0],
                        login: authStatus.login,
                        who: authStatus.name,
                        cls: authStatus.cls,
                        boardtypes: boardtypes 
                    };
                    res.render('mainFrame', context);
                });
            });
        });
    },

  
    tableUpdateProcess: (req, res) => {
        const tableName = req.body.tableName;
        const pkName = req.body.pkName;
        const pkValue = req.body.pkValue;
        
        delete req.body.tableName;
        delete req.body.pkName;
        delete req.body.pkValue;

        const sql = `UPDATE ?? SET ? WHERE ?? = ?`;
        db.query(sql, [tableName, req.body, pkName, pkValue], (err, result) => {
            if (err) throw err;
            res.redirect(`/table/view/${tableName}`);
        });
    },

    
    tableDelete: (req, res) => {
        const { tableName, pkValue } = req.params;

        const pkSql = `SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = ? ORDER BY ORDINAL_POSITION LIMIT 1`;
        db.query(pkSql, [DB_NAME, tableName], (err, cols) => {
            if (err) throw err;
            
            const pkName = cols[0].COLUMN_NAME;
            const delSql = `DELETE FROM ?? WHERE ?? = ?`;
            
            db.query(delSql, [tableName, pkName, pkValue], (err, result) => {
                if (err) throw err;
                res.redirect(`/table/view/${tableName}`);
            });
        });
    }
};