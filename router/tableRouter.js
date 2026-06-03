const express = require('express');
const router = express.Router();

const table = require('../lib/table'); 

router.get('/', (req, res) => {
    table.tableManage(req, res);
});

router.get('/view/:tableName', (req, res) => {
    table.tableView(req, res);
});

router.get('/create/:tableName', (req, res) => {
    table.tableCreate(req, res);
});

router.post('/create_process', (req, res) => {
    table.tableCreateProcess(req, res);
});

router.get('/update/:tableName/:pkValue', (req, res) => {
    table.tableUpdate(req, res);
});

router.post('/update_process', (req, res) => {
    table.tableUpdateProcess(req, res);
});

router.get('/delete/:tableName/:pkValue', (req, res) => {
    table.tableDelete(req, res);
});
module.exports = router;