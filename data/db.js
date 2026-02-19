const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Alexander-89',
    database: 'express-blog-sql'
});

connection.connect((err) => {
    if(err) throw err;
    console.log('Connected to mySQL!');
});

module.exports = connection;