var mysql = require('mysql2');
var db2=
mysql.createConnection({
    host : 'localhost',
    user : 'root',
    password : 'root',
    database : 'webdb2026',
    multipleStatements: true
})
db2.connect()
module.exports=db2;