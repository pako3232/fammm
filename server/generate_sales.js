const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./base.db');

// Включаем поддержку UTF-8
db.run("PRAGMA encoding = 'UTF-8'");

// Массивы для генерации
const flowerIds = [1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const clientIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const userIds = [1, 2];
const packageIds = [1, 2];

// Генерируем 550 продаж за период с 1 марта по 7 апреля 2026
const salesCount = 550;
const startDate = new Date('2026-03-01');
const endDate = new Date('2026-04-07');
const dateRange = endDate - startDate;

console.log(`Генерация ${salesCount} продаж...`);

let saleID = 100; // Начинаем с 100, чтобы не пересекаться с существующими
let saleFlowerID = 100;

db.serialize(() => {
    // Получаем максимальный ID продажи
    db.get("SELECT MAX(id) as maxId FROM sales", (err, row) => {
        if (row && row.maxId) {
            saleID = row.maxId + 1;
        }
        
        // Получаем максимальный ID в sales_flowers
        db.get("SELECT MAX(id) as maxId FROM sales_flowers", (err, row) => {
            if (row && row.maxId) {
                saleFlowerID = row.maxId + 1;
            }
            
            // Начинаем транзакцию для скорости
            db.run("BEGIN TRANSACTION");
            
            for (let i = 0; i < salesCount; i++) {
                // Случайная дата в диапазоне
                const randomDate = new Date(startDate.getTime() + Math.random() * dateRange);
                const dateStr = randomDate.toISOString().slice(0, 19).replace('T', ' ');
                
                // Случайные параметры
                const clientID = clientIds[Math.floor(Math.random() * clientIds.length)];
                const userID = userIds[Math.floor(Math.random() * userIds.length)];
                const packageID = packageIds[Math.floor(Math.random() * packageIds.length)];
                
                // Генерируем случайные цены и скидки
                const basePrice = Math.floor(Math.random() * 5000) + 500; // 500-5500
                const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 300) : 0; // 30% продаж со скидкой
                const deliveryPrice = Math.random() > 0.6 ? Math.floor(Math.random() * 500) : 0; // 40% с доставкой
                const discountedPrice = basePrice - discount + deliveryPrice;
                
                // Вставляем продажу
                db.run(
                    `INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [packageID, discount, deliveryPrice, basePrice, discountedPrice, clientID, userID, dateStr]
                );
                
                // Добавляем 1-5 товаров в продажу
                const itemsCount = Math.floor(Math.random() * 5) + 1;
                for (let j = 0; j < itemsCount; j++) {
                    const flowerID = flowerIds[Math.floor(Math.random() * flowerIds.length)];
                    const quantity = Math.floor(Math.random() * 10) + 1; // 1-10 штук
                    
                    db.run(
                        `INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (?, ?, ?)`,
                        [flowerID, quantity, saleID]
                    );
                }
                
                saleID++;
            }
            
            // Фиксируем транзакцию
            db.run("COMMIT", (err) => {
                if (err) {
                    console.error('Ошибка при коммите:', err);
                    db.run("ROLLBACK");
                } else {
                    console.log(`Успешно добавлено ${salesCount} продаж!`);
                    
                    // Проверяем результат
                    db.get("SELECT COUNT(*) as count FROM sales", (err, row) => {
                        console.log(`Всего продаж в базе: ${row.count}`);
                        db.close();
                    });
                }
            });
        });
    });
});