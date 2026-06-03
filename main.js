const express = require('express');
const session = require('express-session');
const MySqlStore = require('express-mysql-session')(session);

const rootRouter = require('./router/rootRouter');
const authRouter = require('./router/authRouter');
const authorRouter = require('./router/authorRouter');
const codeRouter = require('./router/codeRouter');
const personRouter = require('./router/personRouter'); 
const productRouter = require('./router/productRouter');
const boardRouter = require('./router/boardRouter');
const purchaseRouter = require('./router/purchaseRouter');
const tableRouter = require('./router/tableRouter');
const analRouter = require('./router/analRouter');
const app = express();

const options = {
    host     : 'localhost',
    user     : 'root',
    password : 'root',
    database : 'webdb2026'
};
const sessionStore = new MySqlStore(options);

app.set('views', __dirname + '/views');
app.set('view engine', 'ejs');

app.use(express.static('public')); 
app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    store: sessionStore
}));

app.use('/auth', authRouter);
app.use('/author', authorRouter);
app.use('/code', codeRouter);
app.use('/person', personRouter); 
app.use('/product', productRouter);
console.log('rootRouter 상태:', typeof rootRouter);
console.log('authRouter 상태:', typeof authRouter);
console.log('authorRouter 상태:', typeof authorRouter);

app.use('/', rootRouter);

app.use('/board', boardRouter);

app.use('/', rootRouter);
app.use('/purchase', purchaseRouter);
app.use('/table', tableRouter);
app.use('/anal', analRouter);


app.get('/favicon.ico', (req, res) => res.writeHead(404));
app.listen(3000, () => {
    console.log('Example app listening on port 3000'); 
});