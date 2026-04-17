const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));


// Подключаемся к существующей базе данных CRM
const db = new sqlite3.Database('../../server/base.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Подключено к базе данных CRM');
    }
});

// Инициализация таблиц для интернет-магазина
const initShopTables = () => {
    // Таблица заказов интернет-магазина
    db.run(`
        CREATE TABLE IF NOT EXISTS shop_orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_name TEXT NOT NULL,
            client_phone TEXT NOT NULL,
            delivery_address TEXT,
            delivery_date TEXT,
            delivery_time TEXT,
            payment_method TEXT DEFAULT 'cash',
            status TEXT DEFAULT 'pending',
            total_amount REAL NOT NULL,
            bonus_used INTEGER DEFAULT 0,
            bonus_earned INTEGER DEFAULT 0,
            created_at TEXT DEFAULT (datetime('now', 'localtime')),
            updated_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    `);

    // Таблица товаров в заказах
    db.run(`
        CREATE TABLE IF NOT EXISTS shop_order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            product_type TEXT NOT NULL, -- 'flower' or 'bouquet'
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES shop_orders (id) ON DELETE CASCADE
        )
    `);

    // Таблица настроек магазина
    db.run(`
        CREATE TABLE IF NOT EXISTS shop_settings (
            id INTEGER PRIMARY KEY,
            delivery_cost REAL DEFAULT 300,
            min_order_amount REAL DEFAULT 1000,
            bonus_rate REAL DEFAULT 0.1,
            work_hours_start INTEGER DEFAULT 9,
            work_hours_end INTEGER DEFAULT 21
        )
    `);

    // Вставляем настройки по умолчанию, если их нет
    db.run(`
        INSERT OR IGNORE INTO shop_settings (id, delivery_cost, min_order_amount, bonus_rate, work_hours_start, work_hours_end)
        VALUES (1, 300, 1000, 0.1, 9, 21)
    `);

    // Таблица сообщений чата
    db.run(`
        CREATE TABLE IF NOT EXISTS shop_order_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            text TEXT NOT NULL,
            sender TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now', 'localtime')),
            FOREIGN KEY (order_id) REFERENCES shop_orders (id) ON DELETE CASCADE
        )
    `);

    console.log('Таблицы интернет-магазина инициализированы');
};

// Инициализация таблиц
initShopTables();

// Ждем завершения инициализации таблиц перед запуском сервера
db.serialize(() => {
    // Проверяем, что таблицы созданы
    db.get('SELECT COUNT(*) as count FROM shop_settings', (err, row) => {
        if (err) {
            console.error('Ошибка проверки таблиц:', err.message);
        } else {
            console.log('Таблицы интернет-магазина проверены, записей в shop_settings:', row.count);
        }
    });
});

// Маршруты API

// Получение настроек магазина
app.get('/api/shop/settings', (req, res) => {
    db.get('SELECT * FROM shop_settings WHERE id = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row);
    });
});

// Получение категорий
app.get('/api/shop/categories', (req, res) => {
    db.all('SELECT * FROM categories ORDER BY sort, id', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Получение товаров (с фильтрацией по категориям)
app.get('/api/shop/products', (req, res) => {
    const { category_id, in_stock } = req.query;
    
    let sql = `
        SELECT f.*, c.name as category_name
        FROM flowers f
        LEFT JOIN categories c ON f.category_id = c.id
        WHERE f.quantity > 0
    `;
    
    const params = [];
    
    if (category_id) {
        sql += ' AND f.category_id = ?';
        params.push(category_id);
    }
    
    if (in_stock === 'true') {
        sql += ' AND f.quantity > 0';
    }
    
    sql += ' ORDER BY c.sort, c.id, f.name';
    
    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Получение букетов
app.get('/api/shop/bouquets', (req, res) => {
    db.all(`
        SELECT b.*, 
               GROUP_CONCAT(
                   json_object('flowerID', bc.flowerID, 'quantity', bc.quantity, 'name', f.name, 'price', f.price)
               ) as composition_json
        FROM bouquets b
        LEFT JOIN bouquet_composition bc ON b.id = bc.bouquetID
        LEFT JOIN flowers f ON bc.flowerID = f.id
        GROUP BY b.id
        ORDER BY b.name
    `, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        // Преобразуем JSON строки в объекты
        const bouquets = rows.map(bouquet => ({
            ...bouquet,
            composition: bouquet.composition_json ? 
                JSON.parse(`[${bouquet.composition_json}]`).filter(c => c) : 
                []
        }));
        
        res.json(bouquets);
    });
});

// Проверка бонусов клиента
app.post('/api/shop/check-bonus', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Телефон обязателен' });
    }
    
    db.get('SELECT bonuses, name FROM clients WHERE phoneNumber = ?', [phone], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (!row) {
            return res.json({ exists: false, bonuses: 0, name: '' });
        }
        
        res.json({ 
            exists: true, 
            bonuses: row.bonuses || 0, 
            name: row.name || '' 
        });
    });
});

// Регистрация нового клиента
app.post('/api/shop/register-client', (req, res) => {
    const { name, phone } = req.body;
    
    if (!name || !phone) {
        return res.status(400).json({ error: 'Имя и телефон обязательны' });
    }
    
    db.get('SELECT id FROM clients WHERE phoneNumber = ?', [phone], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) return res.status(400).json({ error: 'Клиент с таким телефоном уже существует' });
        
        db.run('INSERT INTO clients (name, phoneNumber, bonuses) VALUES (?, ?, 0)', 
               [name, phone], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, clientId: this.lastID, message: 'Клиент успешно зарегистрирован' });
        });
    });
});

// Вход клиента
app.post('/api/shop/login-client', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Телефон обязателен' });
    }
    
    db.get('SELECT id, name, phoneNumber, bonuses FROM clients WHERE phoneNumber = ?', [phone], (err, client) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!client) return res.status(404).json({ error: 'Клиент не найден. Зарегистрируйтесь.' });
        
        res.json({ 
            success: true, 
            client: { id: client.id, name: client.name, phone: client.phoneNumber, bonuses: client.bonuses }
        });
    });
});

// Получение заказов клиента
app.get('/api/shop/client-orders', (req, res) => {
    const clientId = req.headers['x-client-id'];
    
    if (!clientId) {
        return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    db.all(`SELECT * FROM shop_orders WHERE client_phone = (SELECT phoneNumber FROM clients WHERE id = ?) ORDER BY created_at DESC`, 
           [clientId], (err, orders) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ orders: orders || [] });
    });
});

// сообщения чата для заказа
app.get('/api/shop/order/:id/messages', (req, res) => {
    db.all('SELECT * FROM shop_order_messages WHERE order_id = ? ORDER BY created_at ASC', 
           [req.params.id], (err, messages) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ messages: messages || [] });
    });
});

app.post('/api/shop/order/:id/messages', (req, res) => {
    const { text, from } = req.body;
    const orderId = req.params.id;
    
    if (!text) return res.status(400).json({ error: 'Текст обязателен' });
    
    db.run('INSERT INTO shop_order_messages (order_id, text, sender) VALUES (?, ?, ?)',
           [orderId, text, from || 'client'], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Оформление заказа
app.post('/api/shop/order', (req, res) => {
    const { 
        client_name, 
        client_phone, 
        delivery_address, 
        delivery_date, 
        delivery_time, 
        payment_method = 'cash',
        items,
        bonus_used = 0 
    } = req.body;
    
    // Валидация данных
    if (!client_name || !client_phone || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Некорректные данные заказа' });
    }
    
    // Проверяем наличие товаров и рассчитываем сумму
    let totalAmount = 0;
    const itemsForOrder = [];
    
    const checkItems = (callback) => {
        let checkedCount = 0;
        
        items.forEach((item, index) => {
            const sql = item.product_type === 'bouquet' 
                ? 'SELECT id, name, price FROM bouquets WHERE id = ?'
                : 'SELECT id, name, price, quantity FROM flowers WHERE id = ?';
                
            db.get(sql, [item.product_id], (err, product) => {
                if (err) {
                    return callback(err);
                }
                
                if (!product) {
                    return callback(new Error(`Товар не найден: ${item.product_id}`));
                }
                
                // Проверка наличия на складе (для цветов)
                if (item.product_type === 'flower' && product.quantity < item.quantity) {
                    return callback(new Error(`Недостаточно товара "${product.name}" на складе`));
                }
                
                const itemTotal = product.price * item.quantity;
                totalAmount += itemTotal;
                
                itemsForOrder.push({
                    product_type: item.product_type,
                    product_id: item.product_id,
                    quantity: item.quantity,
                    price: product.price,
                    name: product.name
                });
                
                checkedCount++;
                if (checkedCount === items.length) {
                    callback(null);
                }
            });
        });
    };
    
    checkItems((err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        
        // Проверяем минимальную сумму заказа
        db.get('SELECT min_order_amount FROM shop_settings WHERE id = 1', (err, settings) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            if (totalAmount < (settings?.min_order_amount || 0)) {
                return res.status(400).json({ 
                    error: `Минимальная сумма заказа ${(settings?.min_order_amount || 0)} ₽` 
                });
            }
            
            // Проверяем бонусы клиента
            db.get('SELECT id, bonuses FROM clients WHERE phoneNumber = ?', [client_phone], (err, client) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                
                let clientId = client?.id;
                let clientBonuses = client?.bonuses || 0;
                
                // Если клиента нет, создаем его
                if (!client) {
                    db.run('INSERT INTO clients (name, phoneNumber, bonuses) VALUES (?, ?, 0)', 
                           [client_name, client_phone], function(err) {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }
                        clientId = this.lastID;
                        proceedWithOrder();
                    });
                } else {
                    proceedWithOrder();
                }
                
                function proceedWithOrder() {
                    // Проверяем, сколько бонусов можно использовать
                    const maxBonusToUse = Math.floor(totalAmount * 0.3); // Максимум 30% от суммы
                    const actualBonusToUse = Math.min(bonus_used, clientBonuses, maxBonusToUse);
                    
                    const finalAmount = totalAmount - actualBonusToUse;
                    
                    // Начисляем бонусы за покупку (10% от финальной суммы)
                    const bonusEarned = Math.floor(finalAmount * 0.1);
                    
                    // Создаем заказ
                    db.run(`
                        INSERT INTO shop_orders (
                            client_name, client_phone, delivery_address, delivery_date, 
                            delivery_time, payment_method, status, total_amount, 
                            bonus_used, bonus_earned, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'), datetime('now', 'localtime'))
                    `, [
                        client_name, client_phone, delivery_address, delivery_date,
                        delivery_time, payment_method, 'pending', finalAmount,
                        actualBonusToUse, bonusEarned
                    ], function(err) {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }
                        
                        const orderId = this.lastID;
                        
                        // Добавляем товары в заказ
                        const insertItems = itemsForOrder.map(item => [
                            orderId, item.product_type, item.product_id, item.quantity, item.price
                        ]);
                        
                        const stmt = db.prepare(`
                            INSERT INTO shop_order_items (order_id, product_type, product_id, quantity, price) 
                            VALUES (?, ?, ?, ?, ?)
                        `);
                        
                        insertItems.forEach(item => stmt.run(item));
                        stmt.finalize();
                        
                        // Обновляем бонусы клиента
                        db.run('UPDATE clients SET bonuses = bonuses - ? + ? WHERE id = ?', 
                               [actualBonusToUse, bonusEarned, clientId], (err) => {
                            if (err) {
                                console.error('Ошибка обновления бонусов:', err);
                            }
                        });
                        
                        // Списываем товары со склада
                        itemsForOrder.forEach(item => {
                            if (item.product_type === 'flower') {
                                db.run('UPDATE flowers SET quantity = quantity - ? WHERE id = ?', 
                                       [item.quantity, item.product_id]);
                            }
                        });
                        
                        res.json({
                            success: true,
                            orderId: orderId,
                            totalAmount: finalAmount,
                            bonusUsed: actualBonusToUse,
                            bonusEarned: bonusEarned,
                            message: 'Заказ успешно оформлен'
                        });
                    });
                }
            });
        });
    });
});

// Получение информации о заказе
app.get('/api/shop/order/:id', (req, res) => {
    const orderId = req.params.id;
    
    db.get('SELECT * FROM shop_orders WHERE id = ?', [orderId], (err, order) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        if (!order) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        db.all(`
            SELECT soi.*, 
                   CASE soi.product_type 
                       WHEN 'flower' THEN f.name 
                       WHEN 'bouquet' THEN b.name 
                   END as product_name
            FROM shop_order_items soi
            LEFT JOIN flowers f ON soi.product_id = f.id AND soi.product_type = 'flower'
            LEFT JOIN bouquets b ON soi.product_id = b.id AND soi.product_type = 'bouquet'
            WHERE soi.order_id = ?
        `, [orderId], (err, items) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            
            res.json({
                order: order,
                items: items
            });
        });
    });
});

// Статусы заказов
app.get('/api/shop/order-statuses', (req, res) => {
    res.json([
        { value: 'pending', label: 'Новый' },
        { value: 'confirmed', label: 'Подтвержден' },
        { value: 'preparing', label: 'Готовится' },
        { value: 'ready', label: 'Готов к выдаче' },
        { value: 'delivered', label: 'Доставлен' },
        { value: 'cancelled', label: 'Отменен' }
    ]);
});

// Список заказов для клиента
app.get('/api/shop/orders', (req, res) => {
    db.all(`SELECT * FROM shop_orders ORDER BY created_at DESC`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message })
        res.json({ orders: rows || [] })
    })
})

// Запуск сервера
const server = app.listen(PORT, () => {
    console.log(`Сервер интернет-магазина запущен на http://localhost:${PORT}`);
    console.log('API доступно по адресам:');
    console.log('  GET  /api/shop/settings - настройки магазина');
    console.log('  GET  /api/shop/categories - категории');
    console.log('  GET  /api/shop/products - товары');
    console.log('  GET  /api/shop/bouquets - букеты');
    console.log('  POST /api/shop/check-bonus - проверка бонусов');
    console.log('  POST /api/shop/register-client - регистрация клиента');
    console.log('  POST /api/shop/order - оформление заказа');
    console.log('  GET  /api/shop/order/:id - информация о заказе');
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`Порт ${PORT} уже занят. Попробуйте:
1. Завершить процесс, использующий порт ${PORT}
2. Или установить другую переменную окружения PORT, например: PORT=3003 npm start`);
        process.exit(1);
    } else {
        throw error;
    }
});
