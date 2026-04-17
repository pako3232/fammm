const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./base.db');
db.get('PRAGMA encoding', (err, row) => {
    console.log('Encoding:', row);
    db.close();
});