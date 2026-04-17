const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./base.db');
db.all('SELECT * FROM users ORDER BY id', (err, rows) => {
    console.log('Users:');
    rows.forEach(row => {
        console.log(`ID: ${row.id}, Login: ${row.login}, FIO: ${row.FIO}, Role: ${row.role}`);
    });
    db.close();
});