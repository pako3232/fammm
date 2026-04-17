const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./base.db');

// Исправляем названия товаров (если нужно)
const flowers = [
    // Уже исправлены, но можно оставить для повторного запуска
    [8, 'Пион'],
    [9, 'Хризантема'],
    [10, 'Гвоздика'],
    [11, 'Толстянка'],
    [12, 'Мишка 20см'],
    [13, 'Мишка 30см'],
    [14, 'Заяц'],
    [15, 'Ваза керамическая'],
    [16, 'Ваза стеклянная'],
    [17, 'Горшок пластиковый'],
    [18, 'Лента атласная'],
    [19, 'Бумага упаковочная'],
    [20, 'Коробка для букета'],
    [21, 'Эвкалипт'],
    [22, 'Лаванда'],
    [23, 'Физалис'],
    [24, 'Кактус'],
    [25, 'Фиалка'],
    [26, 'Lily']
];

// Исправляем имена клиентов
const clients = [
    [3, 'Иван', 'Петров'],
    [4, 'Мария', 'Сидорова'],
    [5, 'Алексей', 'Ivanov'],
    [6, 'Елена', 'Смирнова'],
    [7, 'Дмитрий', 'Козлов'],
    [8, 'Ольга', 'Морозова'],
    [9, 'Андрей', 'Волков'],
    [10, 'Наталья', 'Лебедева'],
    [11, 'Сергей', 'Соколов'],
    [12, 'Анна', 'Новикова']
];

console.log('Исправление кодировки...');

db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    // Исправляем товары
    flowers.forEach(([id, name]) => {
        db.run('UPDATE flowers SET name = ? WHERE id = ?', [name, id]);
    });
    
    // Исправляем клиентов
    clients.forEach(([id, name, surname]) => {
        db.run('UPDATE clients SET name = ?, surname = ? WHERE id = ?', [name, surname, id]);
    });
    
    db.run('COMMIT', (err) => {
        if (err) {
            console.error('Ошибка:', err);
            db.run('ROLLBACK');
        } else {
            console.log('Данные обновлены!');
            
            // Проверяем клиентов
            db.all('SELECT id, name, surname FROM clients ORDER BY id', (err, rows) => {
                if (err) {
                    console.error('Ошибка при проверке:', err);
                } else {
                    console.log('\nКлиенты:');
                    rows.forEach(row => {
                        console.log(`${row.id} | ${row.name} | ${row.surname}`);
                    });
                }
                db.close();
            });
        }
    });
});
