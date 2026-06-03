var db = require('./db');
var sanitizeHtml = require('sanitize-html');
const auth = require('./auth');
function authIsOwner(req, res) {
    var loginid = ''; 
    var name = 'Guest';
    var login = false;
    var cls = 'NON';
    if (req.session.is_logined) {
        loginid = req.session.loginid; 
        name = req.session.name;
        login = true;
        cls = req.session.cls;
    }
    return { loginid, name, login, cls };
}

function getFormattedDate() {
    var d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}:${String(d.getHours()).padStart(2, '0')}시 ${String(d.getMinutes()).padStart(2, '0')}분 ${String(d.getSeconds()).padStart(2, '0')}초`;
}

module.exports = {

    

    typeview: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근 가능합니다."); history.back();</script>`);
            return;
        }

        var sql1 = `SELECT * FROM boardtype; `;
        var sql2 = `SELECT * FROM boardtype; `;
        var sql3 = `SELECT * FROM code; `; 

        db.query(sql1 + sql2 + sql3, (error, results) => {
            if (error) throw error;
            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'boardtype.ejs', 
                boardtypes: results[0], 
                types: results[1],
                codes: results[2]  
            };
            res.render('mainFrame', context);
        });
    },

    typecreate: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        
        if (cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근 가능합니다."); history.back();</script>`);
            return;
        }

        var sql1 = 'SELECT * FROM boardtype; ';
        var sql2 = 'SELECT * FROM code; '; 

        db.query(sql1 + sql2, (error, results) => {
            if (error) throw error;
            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'boardtypeCU.ejs',
                boardtypes: results[0],
                codes: results[1], 
                mode: 'create'
            };
            res.render('mainFrame', context);
        });
    },

    typecreate_process: (req, res) => {
        const post = req.body;
        const numPerPage = post.numPerPage ? parseInt(post.numPerPage, 10) : 10;

        const sql = `INSERT INTO boardtype (title, description, write_YN, re_YN, numPerPage) VALUES (?, ?, ?, ?, ?)`;
        const params = [
            sanitizeHtml(post.title),
            sanitizeHtml(post.description),
            sanitizeHtml(post.write_YN),
            sanitizeHtml(post.re_YN),
            numPerPage 
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/board/type/view');
        });
    },

    typeupdate: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        const typeId = req.params.typeId;

        if (cls !== 'MNG') {
            res.send(`<script>alert("관리자만 접근 가능합니다."); history.back();</script>`);
            return;
        }

        var sql1 = `SELECT * FROM boardtype; `;
        var sql2 = `SELECT * FROM boardtype WHERE type_id = ?; `;
        var sql3 = `SELECT * FROM code; `; 

        db.query(sql1 + sql2 + sql3, [typeId], (error, results) => {
            if (error) throw error;
            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'boardtypeCU.ejs', 
                boardtypes: results[0],
                boardtype: results[1][0],
                codes: results[2], 
                mode: 'update'
            };
            res.render('mainFrame', context);
        });
    },

    typeupdate_process: (req, res) => {
        const post = req.body;
        const numPerPage = post.numPerPage ? parseInt(post.numPerPage, 10) : 10;

        const sql = `UPDATE boardtype SET title=?, description=?, write_YN=?, re_YN=?, numPerPage=? WHERE type_id=?`;
        const params = [
            sanitizeHtml(post.title),
            sanitizeHtml(post.description),
            sanitizeHtml(post.write_YN),
            sanitizeHtml(post.re_YN),
            numPerPage, 
            sanitizeHtml(post.type_id) 
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            res.redirect('/board/type/view');
        });
    },

    typedelete_process: (req, res) => {
        const typeId = req.params.typeId;
        
        db.query('DELETE FROM boardtype WHERE type_id = ?', [typeId], (error, result) => {
            if (error) {
                if(error.errno === 1451) {
                    res.send(`<script>alert("게시판에 작성된 글이 남아 있어 삭제할 수 없습니다."); history.back();</script>`);
                } else {
                    throw error;
                }
            } else {
                res.redirect('/board/type/view');
            }
        });
    },


    view: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
    
        var pNum = parseInt(req.params.pNum, 10);
        if (!pNum || isNaN(pNum)) {
            pNum = 1;
        }
        var sql1 = `SELECT * FROM boardtype; `;
        var sql2 = `SELECT * FROM boardtype WHERE type_id = ?; `;
        var sql3 = `SELECT COUNT(*) AS total FROM board WHERE type_id = ?; `;
        var sql4 = `SELECT * FROM code; `; 

        db.query(sql1 + sql2 + sql3 + sql4, [sntzedTypeId, sntzedTypeId], (error, results) => {
            if (error) throw error;
            var boardtypes = results[0];
            var currentBoardType = results[1][0];
            var total = results[2][0].total;
            var codes = results[3]; 

            var numPerPage = parseInt(currentBoardType.numPerPage, 10); 
    
            if (!numPerPage || numPerPage <= 0) {
                numPerPage = 3; 
            }
            var offs = (pNum - 1) * numPerPage; 
            var totalPages = Math.ceil(total / numPerPage);
            if (totalPages < 1) totalPages = 1; 
            
            var sql5 = `SELECT b.board_id, b.title, b.date, p.name, b.loginid FROM board b JOIN person p ON b.loginid = p.loginid WHERE b.type_id = ? ORDER BY b.p_id DESC, b.board_id ASC LIMIT ? OFFSET ?`;
                    db.query(sql5, [sntzedTypeId, numPerPage, offs], (err, boards) => {
                        if (err) throw err;
                        const context = {
                            who: name,
                            login: login,
                            cls: cls,
                            body: 'board.ejs', 
                            boardtypes: boardtypes,
                            btname: results[1], 
                            boards: boards,
                            codes: codes, 
                            pNum: pNum,
                            totalPages: totalPages
                        };
                        res.render('mainFrame', context);
                    });
                });
            },

    detail: (req, res) => {
        const { name, login, cls, loginid } = authIsOwner(req, res);
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedpNum = sanitizeHtml(req.params.pNum);

        var sql1 = `SELECT * FROM boardtype; `;
        
        var sql2 = `
            SELECT b.*, p.name, 
                   (SELECT COUNT(*) FROM board WHERE p_id = b.p_id AND title LIKE '[답변]%') AS ansCount
            FROM board b 
            JOIN person p ON b.loginid = p.loginid 
            WHERE b.board_id = ?;
        `;
        
        var sql3 = `SELECT * FROM code; `; 

        db.query(sql1 + sql2 + sql3, [sntzedBoardId], (error, results) => {
            if (error) throw error;
            
            const hasAnswer = results[1][0].ansCount > 0;

            const context = {
                who: name,
                login: login,
                cls: cls,
                loginid: loginid, 
                body: 'boardCRU.ejs',
                boardtypes: results[0],
                board: results[1][0],
                codes: results[2], 
                pNum: sntzedpNum,
                hasAnswer: hasAnswer,
                mode: 'detail'
            };
            res.render('mainFrame', context);
        });
    },

    create: (req, res) => {
        const { name, login, cls } = authIsOwner(req, res);
        var sntzedTypeId = sanitizeHtml(req.params.typeId);

        var sql1 = `SELECT * FROM boardtype; `;
        var sql2 = `SELECT * FROM boardtype WHERE type_id = ?; `;
        var sql3 = `SELECT * FROM code; `; 

        db.query(sql1 + sql2 + sql3, [sntzedTypeId], (error, results) => {
            if (error) throw error;
            
            var currentBoardType = results[1][0];
            
            if (cls === 'CUS' && currentBoardType.write_YN === 'N') {
                res.send(`<script>alert("이 게시판은 일반 사용자가 글을 쓸 수 없습니다."); history.back();</script>`);
                return;
            }

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'boardCRU.ejs',
                boardtypes: results[0],
                btname: results[1],
                codes: results[2], 
                mode: 'create'
            };
            res.render('mainFrame', context);
        });
    },

    create_process: (req, res) => {
        const { loginid } = authIsOwner(req, res);
        const post = req.body;
        const date = getFormattedDate();

        const sql = `INSERT INTO board (type_id, p_id, loginid, password, title, date, content) VALUES (?, 0, ?, ?, ?, ?, ?)`;
        const params = [
            sanitizeHtml(post.type_id),
            loginid, 
            sanitizeHtml(post.password), 
            sanitizeHtml(post.title),
            date,
            sanitizeHtml(post.content)
        ];

        db.query(sql, params, (error, result) => {
            if (error) throw error;
            
            const newBoardId = result.insertId; 
            
            const updateSql = `UPDATE board SET p_id = ? WHERE board_id = ?`;
            
            db.query(updateSql, [newBoardId, newBoardId], (err2, result2) => {
                if (err2) throw err2;
                
                res.redirect(`/board/view/${post.type_id}/1`);
            });
        });
    },

    update: (req, res) => {
        const { name, login, cls, loginid } = authIsOwner(req, res);
        var sntzedBoardId = sanitizeHtml(req.params.boardId);
        var sntzedTypeId = sanitizeHtml(req.params.typeId);
        var sntzedpNum = sanitizeHtml(req.params.pNum);

        var sql1 = `SELECT * FROM boardtype; `;
        var sql2 = `SELECT b.*, p.name FROM board b JOIN person p ON b.loginid = p.loginid WHERE b.board_id = ?; `;
        var sql3 = `SELECT * FROM code; `; 
        
        db.query(sql1 + sql2 + sql3, [sntzedBoardId], (error, results) => {
            if (error) throw error;

            var boardData = results[1][0];

            if (cls !== 'MNG' && boardData.loginid !== loginid) {
                res.send(`<script>alert("본인이 작성한 글만 수정할 수 있습니다."); history.back();</script>`);
                return;
            }

            const context = {
                who: name,
                login: login,
                cls: cls,
                body: 'boardCRU.ejs',
                boardtypes: results[0],
                board: boardData,
                codes: results[2], 
                type_id: sntzedTypeId,
                pNum: sntzedpNum,
                mode: 'update'
            };
            res.render('mainFrame', context);
        });
    },

    update_process: (req, res) => {
        const { cls } = authIsOwner(req, res);
        const post = req.body;
        
        db.query('SELECT password FROM board WHERE board_id = ?', [post.board_id], (error, results) => {
            if (error) throw error;
            
            var dbPassword = results[0].password;
            
            if (cls === 'MNG' || post.password === dbPassword) {
                const sql = `UPDATE board SET title=?, content=?, date=? WHERE board_id=?`;
                const date = getFormattedDate(); 
                
                db.query(sql, [sanitizeHtml(post.title), sanitizeHtml(post.content), date, post.board_id], (err, result) => {
                    if (err) throw err;
                    res.redirect(`/board/detail/${post.board_id}/${post.pNum}`);
                });
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`<script>
                            alert("비밀번호가 일치하지 않습니다.");
                            setTimeout("location.href='http://localhost:3000/board/update/${post.board_id}/${post.type_id}/${post.pNum}'", 1000);
                         </script>`);
            }
        });
    },

    delete_process: (req, res) => {
        const auth = authIsOwner(req, res);
        const cls = auth.cls;
        const currentLoginId = auth.loginid || (req.session ? req.session.loginid : null); 

        var boardId = req.params.boardId || req.params.board_id; 
        var typeId = req.params.typeId || req.params.type_id;
        var pNum = req.params.pNum;

        var sntzedBoardId = sanitizeHtml(boardId);
        var sntzedTypeId = sanitizeHtml(typeId);
        var sntzedpNum = sanitizeHtml(pNum);

        db.query('SELECT loginid FROM board WHERE board_id = ?', [sntzedBoardId], (error, results) => {
            if (error) throw error;
            
            if (results.length === 0) {
                res.send(`<script>alert("이미 삭제되었거나 존재하지 않는 게시글입니다."); history.back();</script>`);
                return;
            }
            
            var dbLoginId = results[0].loginid; 

            if (cls === 'MNG' || currentLoginId === dbLoginId) {
                db.query('DELETE FROM board WHERE board_id = ?', [sntzedBoardId], (err, result) => {
                    if (err) throw err;
                    res.redirect(`/board/view/${sntzedTypeId}/${sntzedpNum}`); 
                });
            } else {
                res.send(`<script>alert("본인이 작성한 글만 삭제할 수 있습니다."); history.back();</script>`);
            }
        });
    },
    typeview: (req, res) => {
        var authStatus = auth.authIsOwner(req, res);

        const sql = `SELECT * FROM boardtype`;
        
        db.query(sql, (err, boardtypes) => {
            if (err) throw err;

            const context = {
                body: 'boardTypeView.ejs',
                boardtypes: boardtypes, 
                login: authStatus.login,
                who: authStatus.name,
                cls: authStatus.cls
            };
            res.render('mainFrame', context);
        });
    },
    answer: (req, res) => {
        var authStatus = auth.authIsOwner(req, res);
        const { boardId, pNum } = req.params;

        db.query(`SELECT * FROM boardtype`, (err, boardtypes) => {
            if (err) throw err;

            db.query(`SELECT * FROM board WHERE board_id = ?`, [boardId], (err, results) => {
                if (err) throw err;
                
                const context = {
                    body: 'boardAnswer.ejs', 
                    board: results[0],       
                    pNum: pNum,
                    login: authStatus.login,
                    who: authStatus.name,
                    cls: authStatus.cls,
                    boardtypes: boardtypes 
                };
                res.render('mainFrame', context);
            });
        });
    },

    answer_process: (req, res) => {
        const post = req.body;
        
        db.query(`SELECT title, p_id FROM board WHERE board_id = ?`, [post.board_id], (err, results) => {
            if (err) throw err;
            
            const originalTitle = results[0].title;
            const originalPid = results[0].p_id; 
            
            const replyTitle = '[답변] : ' + originalTitle;
            
            const loginid = req.session.loginid; 
            const password = 'admin';
            
            const insertSql = `
                INSERT INTO board (type_id, p_id, loginid, password, title, date, content) 
                VALUES (?, ?, ?, ?, ?, NOW(), ?)
            `;
            
            db.query(insertSql, [post.type_id, originalPid, loginid, password, replyTitle, post.answer_content], (err, result) => {
                if (err) throw err;
                res.redirect(`/board/view/${post.type_id}/${post.pNum}`);
            });
        });
    },
};