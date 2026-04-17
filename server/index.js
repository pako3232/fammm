const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser')
const sqlite = require('sqlite3').verbose()
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const db = new sqlite.Database('./base.db', (err) => {
    if (err) return console.log(err)
    db.run("PRAGMA encoding = 'UTF-8'", () => {
        console.log("БД подключена (UTF-8)")
    })
})

// ─── МИГРАЦИИ БД (запускаются один раз при старте) ───────────
db.serialize(() => {
    db.run(`ALTER TABLE flowers ADD COLUMN unit TEXT`, () => { })
    db.run(`ALTER TABLE flowers ADD COLUMN image_path TEXT`, () => { })
    db.run(`ALTER TABLE flowers ADD COLUMN category_id INTEGER`, () => { })
    db.run(`ALTER TABLE flowers ADD COLUMN quantity INTEGER NOT NULL DEFAULT 0`, () => { })

    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        sort INTEGER DEFAULT 0
    )`)

    db.run(`CREATE TABLE IF NOT EXISTS bouquets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        image_path TEXT
    )`)

    db.run(`CREATE TABLE IF NOT EXISTS bouquet_composition (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bouquetID INTEGER NOT NULL,
        flowerID INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1
    )`)

    db.run(`CREATE TABLE IF NOT EXISTS writeoffs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flowerID INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        reason TEXT,
        note TEXT,
        date TEXT,
        userID INTEGER
    )`)

    // Базовые категории (если таблица только что создана)
    db.get(`SELECT COUNT(*) as cnt FROM categories`, (err, row) => {
        if (!err && row && row.cnt === 0) {
            const cats = ['Срезанные цветы', 'Сухоцветы', 'Комнатные растения', 'Мягкие игрушки', 'Вазы', 'Упаковка', 'Прочее']
            cats.forEach((name, i) => {
                db.run(`INSERT INTO categories (name, sort) VALUES (?, ?)`, [name, i])
            })
        }
    })

    // Миграция: делаем surname nullable в clients
    db.all(`PRAGMA table_info(clients)`, (err, cols) => {
        const surnameCol = cols.find(c => c.name === 'surname')
        if (surnameCol && surnameCol.notnull === 1) {
            console.log('Миграция: исправляем surname в clients...')
            db.run(`ALTER TABLE clients RENAME TO clients_old`, () => {
                db.run(`CREATE TABLE IF NOT EXISTS clients (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    surname TEXT,
                    phoneNumber TEXT NOT NULL,
                    bonuses TEXT NOT NULL DEFAULT '0'
                )`, () => {
                    db.run(`INSERT INTO clients (id, name, surname, phoneNumber, bonuses) 
                          SELECT id, name, NULL, phoneNumber, bonuses FROM clients_old`, () => {
                        db.run(`DROP TABLE clients_old`, () => {
                            console.log('Миграция clients выполнена')
                        })
                    })
                })
            })
        }
    })
})

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json())

// ─── ЗАГРУЗКА КАРТИНОК ──────────────────────────────────────
const UPLOADS_DIR = './uploads'
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR)

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname)
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext)
    }
})
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } })
app.use('/uploads', express.static(UPLOADS_DIR))

app.post('/uploadImage', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).send({ error: 'No file' })
    res.send({ filename: req.file.filename })
})

// ─── АВТОРИЗАЦИЯ ─────────────────────────────────────────────
app.post('/auth', (req, res) => {
    const { login, password } = req.body
    // Используем параметризованный запрос для защиты от SQL-инъекций
    db.get(`SELECT login, role, id, FIO FROM users WHERE login = ? AND password = ?`, [login, password], (err, row) => {
        if (err) return console.log(err)
        if (!row) return res.status(400).send({ message: "Неверный логин или пароль" })
        res.status(200).send({ info: row })
    })
})

// ─── УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ ───────────────────────────────
app.get('/api/users', (req, res) => {
    db.all(`SELECT id, login, role, FIO FROM users ORDER BY id DESC`, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ info: rows || [] })
    })
})

app.post('/api/users', (req, res) => {
    const { login, password, role, FIO } = req.body
    if (!login || !password || !role) {
        return res.status(400).send({ message: 'Логин, пароль и роль обязательны' })
    }
    db.get(`SELECT id FROM users WHERE login = ?`, [login], (err, row) => {
        if (row) return res.status(400).send({ message: 'Пользователь с таким логином уже существует' })
        db.run(`INSERT INTO users (login, password, role, FIO) VALUES (?, ?, ?, ?)`,
            [login.trim(), password, role, FIO?.trim() || null],
            function (err2) {
                if (err2) return res.status(500).send({ error: err2.message })
                res.send({ id: this.lastID })
            }
        )
    })
})

app.put('/api/users/:id', (req, res) => {
    const { login, password, role, FIO } = req.body
    const { id } = req.params
    if (!login || !role) return res.status(400).send({ message: 'Логин и роль обязательны' })
    
    db.get(`SELECT id FROM users WHERE login = ? AND id != ?`, [login, id], (err, row) => {
        if (row) return res.status(400).send({ message: 'Пользователь с таким логином уже существует' })
        
        let query, params
        if (password) {
            query = `UPDATE users SET login = ?, password = ?, role = ?, FIO = ? WHERE id = ?`
            params = [login.trim(), password, role, FIO?.trim() || null, id]
        } else {
            query = `UPDATE users SET login = ?, role = ?, FIO = ? WHERE id = ?`
            params = [login.trim(), role, FIO?.trim() || null, id]
        }
        
        db.run(query, params, err2 => {
            if (err2) return res.status(500).send({ error: err2.message })
            res.send({ ok: true })
        })
    })
})

app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params
    const currentUserId = localStorage.getItem ? null : req.headers['x-user-id']
    if (id == currentUserId) return res.status(400).send({ message: 'Нельзя удалить себя' })
    
    db.run(`DELETE FROM users WHERE id = ?`, [id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

// ─── БОНУСЫ ──────────────────────────────────────────────────
app.post('/bonusCheck', (req, res) => {
    const { phoneNumber } = req.body
    // Используем параметризованный запрос для защиты от SQL-инъекций
    db.get(`SELECT * FROM clients WHERE phoneNumber = ?`, [phoneNumber], (err, row) => {
        if (err) return console.log(err)
        if (!row) return res.status(400).send({ message: "Клиент не найден" })
        res.status(200).send({ info: row })
    })
})

// ─── КАТЕГОРИИ ───────────────────────────────────────────────
app.get('/getCategories', (req, res) => {
    db.all(`SELECT * FROM categories ORDER BY sort, id`, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ info: rows })
    })
})

app.post('/addCategory', (req, res) => {
    const { name } = req.body
    db.run(`INSERT INTO categories (name) VALUES (?)`, [name], function (err) {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ id: this.lastID })
    })
})

app.put('/updateCategory/:id', (req, res) => {
    const { name } = req.body
    db.run(`UPDATE categories SET name = ? WHERE id = ?`, [name, req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

app.delete('/deleteCategory/:id', (req, res) => {
    db.run(`DELETE FROM categories WHERE id = ?`, [req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

// ─── ЦВЕТЫ / ТОВАРЫ ──────────────────────────────────────────
app.get('/getFlowers', (req, res) => {
    db.all(`
        SELECT f.*, c.name as category_name
        FROM flowers f
        LEFT JOIN categories c ON f.category_id = c.id
        ORDER BY c.sort, c.id, f.name
    `, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        res.status(200).send({ info: rows })
    })
})

app.post('/addFlower', (req, res) => {
    const { name, price, unit, image_path, category_id, quantity } = req.body
    const stockQty = Math.max(0, Math.floor(Number(quantity ?? 0)))
    db.run(
        `INSERT INTO flowers (name, price, unit, image_path, category_id, quantity) VALUES (?, ?, ?, ?, ?, ?)`,
        [name, price, unit || null, image_path || null, category_id || null, stockQty],
        function (err) {
            if (err) return res.status(500).send({ error: err.message })
            res.send({ id: this.lastID })
        }
    )
})

app.put('/updateFlower/:id', (req, res) => {
    const { name, price, unit, image_path, category_id, quantity } = req.body
    const stockQty = Math.max(0, Math.floor(Number(quantity ?? 0)))
    const updates = ['name = ?', 'price = ?', 'unit = ?', 'category_id = ?', 'quantity = ?']
    const params = [name, price, unit || null, category_id || null, stockQty]
    if (image_path) { updates.push('image_path = ?'); params.push(image_path) }
    params.push(req.params.id)
    db.run(`UPDATE flowers SET ${updates.join(', ')} WHERE id = ?`, params, err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

app.delete('/deleteFlower/:id', (req, res) => {
    db.run(`DELETE FROM flowers WHERE id = ?`, [req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

// ─── УПАКОВКА ────────────────────────────────────────────────
app.get("/getPackages", (req, res) => {
    db.all("SELECT * FROM packages", (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        res.status(200).send({ info: rows })
    })
})

app.post('/addPackage', (req, res) => {
    const { name, price } = req.body
    db.run(`INSERT INTO packages (name, price) VALUES (?, ?)`, [name, price], function (err) {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ id: this.lastID })
    })
})

app.put('/updatePackage/:id', (req, res) => {
    const { name, price } = req.body
    db.run(`UPDATE packages SET name = ?, price = ? WHERE id = ?`, [name, price, req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

app.delete('/deletePackage/:id', (req, res) => {
    db.run(`DELETE FROM packages WHERE id = ?`, [req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

// ─── БУКЕТЫ ──────────────────────────────────────────────────
app.get('/getBouquets', (req, res) => {
    db.all(`SELECT * FROM bouquets`, (err, bouquets) => {
        if (err) return res.status(500).send({ error: err.message })
        if (!bouquets.length) return res.send({ info: [] })
        let pending = bouquets.length
        bouquets.forEach(b => {
            db.all(
                `SELECT bc.flowerID, bc.quantity, f.name, f.price, f.image_path
                 FROM bouquet_composition bc
                 JOIN flowers f ON f.id = bc.flowerID
                 WHERE bc.bouquetID = ?`,
                [b.id],
                (err2, comp) => {
                    b.composition = comp || []
                    if (--pending === 0) res.send({ info: bouquets })
                }
            )
        })
    })
})

app.post('/addBouquet', (req, res) => {
    const { name, price, image_path, composition } = req.body
    db.run(`INSERT INTO bouquets (name, price, image_path) VALUES (?, ?, ?)`,
        [name, price, image_path || null],
        function (err) {
            if (err) return res.status(500).send({ error: err.message })
            const bouquetID = this.lastID
            if (!composition?.length) return res.send({ id: bouquetID })
            let done = 0
            composition.forEach(c => {
                db.run(`INSERT INTO bouquet_composition (bouquetID, flowerID, quantity) VALUES (?, ?, ?)`,
                    [bouquetID, c.flowerID, c.quantity],
                    () => { if (++done === composition.length) res.send({ id: bouquetID }) }
                )
            })
        }
    )
})

app.put('/updateBouquet/:id', (req, res) => {
    const { name, price, image_path, composition } = req.body
    const id = req.params.id
    const updates = ['name = ?', 'price = ?']
    const params = [name, price]
    if (image_path) { updates.push('image_path = ?'); params.push(image_path) }
    params.push(id)
    db.run(`UPDATE bouquets SET ${updates.join(', ')} WHERE id = ?`, params, err => {
        if (err) return res.status(500).send({ error: err.message })
        db.run(`DELETE FROM bouquet_composition WHERE bouquetID = ?`, [id], () => {
            if (!composition?.length) return res.send({ ok: true })
            let done = 0
            composition.forEach(c => {
                db.run(`INSERT INTO bouquet_composition (bouquetID, flowerID, quantity) VALUES (?, ?, ?)`,
                    [id, c.flowerID, c.quantity],
                    () => { if (++done === composition.length) res.send({ ok: true }) }
                )
            })
        })
    })
})

app.delete('/deleteBouquet/:id', (req, res) => {
    const id = req.params.id
    db.run(`DELETE FROM bouquet_composition WHERE bouquetID = ?`, [id], () => {
        db.run(`DELETE FROM bouquets WHERE id = ?`, [id], err => {
            if (err) return res.status(500).send({ error: err.message })
            res.send({ ok: true })
        })
    })
})

// ─── ПРОДАЖИ ─────────────────────────────────────────────────
app.post("/pushSale", (req, res) => {
    const { items, package: pkg, discount, bonus, deliveryPrice, fullPrice, discountedPrice, date, clientID, userID } = req.body

    // Формируем локальное время (Новосибирск UTC+7)
    const localDate = new Date();
    const formattedDate = localDate.toISOString().slice(0, 19).replace('T', ' ');

    const query = "INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, date, clientID, userID) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"

    db.run(query, [pkg, discount, deliveryPrice, fullPrice, discountedPrice, formattedDate, clientID, userID], function (err) {
        if (err) {
            console.log(err)
            return res.status(500).send({ message: "Ошибка добавления данных" })
        }

        if (bonus) db.run("UPDATE clients SET bonuses = bonuses + ? WHERE id = ?", [bonus, clientID])
        if (discount) db.run("UPDATE clients SET bonuses = bonuses - ? WHERE id = ?", [discount, clientID])

        const saleID = this.lastID

        // items — массив { id, quantity, price } (товары, не букеты)
        const insertQ = "INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (?, ?, ?)"
        const promises = (items || []).map(item =>
            new Promise((resolve, reject) => {
                db.run(insertQ, [item.id, item.quantity, saleID], function (err) {
                    if (err) reject(err); else resolve(this.lastID)
                })
            })
        )

        Promise.all(promises)
            .then(itemIDs => res.status(200).send({ message: "Продажа добавлена", saleID, itemIDs }))
            .catch(err => { console.log(err); res.status(500).send({ message: "Ошибка добавления товаров" }) })
    })
})

app.get("/getAll", (req, res) => {
    const sql = `SELECT
                    s.id as saleID,
                    s.packageID,
                    s.discount,
                    s.deliverPrice,
                    s.price,
                    s.discountedPrice,
                    u.FIO as florist,
                    s.date,
                    f.name,
                    f.price as flowerPrice,
                    f.image_path,
                    sf.flower as flowerID,
                    sf.quantity,
                    c.name as clientName,
                    c.phoneNumber,
                    p.name as packageName,
                    p.price as packagePrice
                    FROM sales s
                    LEFT JOIN sales_flowers sf ON s.id = sf.saleID
                    LEFT JOIN flowers f ON sf.flower = f.id
                    LEFT JOIN clients c on s.clientID = c.id
                    LEFT JOIN packages p on s.packageID = p.id
                    LEFT JOIN users u on s.userID = u.id
                    ORDER BY s.id DESC`

    db.all(sql, (err, sales) => {
        if (err) return res.status(500).send({ error: "Ошибка при получении данных о продажах" })
        const fullSales = {}
        sales.forEach(sale => {
            let formattedDate = null
            if (sale.date) {
                formattedDate = new Date(sale.date.replace(" ", "T") + "Z").toLocaleString("ru-RU", {
                    timeZone: "Asia/Novosibirsk",
                    year: "numeric", month: "2-digit", day: "2-digit",
                    hour: "2-digit", minute: "2-digit"
                })
            }
            if (!fullSales[sale.saleID]) {
                fullSales[sale.saleID] = {
                    id: sale.saleID,
                    packageID: sale.packageID,
                    discount: sale.discount,
                    deliveryPrice: sale.deliverPrice,
                    price: sale.price,
                    discountedPrice: sale.discountedPrice,
                    date: formattedDate,
                    clientName: sale.clientName,
                    phoneNumber: sale.phoneNumber,
                    packageName: sale.packageName,
                    packagePrice: sale.packagePrice,
                    florist: sale.florist,
                    flowers: []
                }
            }
            if (sale.flowerID) {
                fullSales[sale.saleID].flowers.push({
                    flowerID: sale.flowerID,
                    quantity: sale.quantity,
                    name: sale.name,
                    price: sale.flowerPrice,
                    image_path: sale.image_path
                })
            }
        })
        const arr = Object.values(fullSales).reverse()
        res.status(200).send({ sales: arr })
    })
})

app.get('/getTodayStats', (req, res) => {
    const now = new Date();
    const novosibirsk = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const dayStart = novosibirsk.toISOString().slice(0, 10) + ' 00:00:00';
    const dayEnd = novosibirsk.toISOString().slice(0, 10) + ' 23:59:59';
    
    console.log('getTodayStats:', dayStart, '—', dayEnd)
    
    const sql = `SELECT 
                    COALESCE(SUM(CAST(discountedPrice AS REAL)), 0) as todayRevenue,
                    COUNT(*) as salesCount
                 FROM sales 
                 WHERE date >= ? AND date <= ?`
    
    db.get(sql, [dayStart, dayEnd], (err, row) => {
        if (err) {
            console.log('getTodayStats error:', err)
            return res.status(500).send({ error: err.message })
        }
        console.log('getTodayStats result:', row)
        res.status(200).send({ info: [row] })
    })
})

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`)
})

app.get('/getWriteoffs', (req, res) => {
    const sql = `
        SELECT w.id, w.flowerID, w.quantity, w.reason, w.note, w.date,
               f.name as flowerName, f.price as flowerPrice, f.image_path,
               u.FIO as florist
        FROM writeoffs w
        LEFT JOIN flowers f ON f.id = w.flowerID
        LEFT JOIN users u ON u.id = w.userID
        ORDER BY w.id DESC
    `
    db.all(sql, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        const formatted = (rows || []).map(r => {
            let formattedDate = null
            if (r.date) {
                formattedDate = new Date(r.date.replace(" ", "T") + "Z").toLocaleString("ru-RU", {
                    timeZone: "Asia/Novosibirsk",
                    year: "numeric", month: "2-digit", day: "2-digit",
                    hour: "2-digit", minute: "2-digit"
                })
            }
            return {
                id: r.id,
                flowerID: r.flowerID,
                flowerName: r.flowerName,
                flowerPrice: r.flowerPrice,
                image_path: r.image_path,
                quantity: r.quantity,
                reason: r.reason,
                note: r.note,
                date: formattedDate,
                florist: r.florist
            }
        })
        res.status(200).send({ info: formatted })
    })
})

app.post('/addWriteoff', (req, res) => {
    const { flowerID, quantity, reason, note, date, userID } = req.body
    const qty = Math.max(1, Math.floor(Number(quantity || 0)))
    if (!flowerID || !qty) return res.status(400).send({ message: 'Неверные данные' })

    db.get(`SELECT quantity FROM flowers WHERE id = ?`, [flowerID], (err, row) => {
        if (err) return res.status(500).send({ error: err.message })
        if (!row) return res.status(404).send({ message: 'Товар не найден' })
        if (Number(row.quantity) < qty) return res.status(400).send({ message: 'Недостаточно товара на складе' })

        db.run(`UPDATE flowers SET quantity = quantity - ? WHERE id = ?`, [qty, flowerID], err2 => {
            if (err2) return res.status(500).send({ error: err2.message })
            const finalDate = date || new Date().toISOString().slice(0, 19).replace('T', ' ')
            db.run(
                `INSERT INTO writeoffs (flowerID, quantity, reason, note, date, userID)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [flowerID, qty, reason || null, note || null, finalDate, userID || null],
                function (err3) {
                    if (err3) return res.status(500).send({ error: err3.message })
                    res.send({ id: this.lastID })
                }
            )
        })
    })
})
// ─── ОТЧЕТЫ ──────────────────────────────────────────────────

// Общая статистика за период
app.get('/api/reports/summary', (req, res) => {
    const { startDate, endDate } = req.query;
    
    // Используем локальное время (Новосибирск UTC+7)
    const now = new Date();
    const localOffset = 7 * 60; // UTC+7 в минутах
    const localTime = new Date(now.getTime() + (localOffset - now.getTimezoneOffset()) * 60000);
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    } else if (startDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?)';
        params = [startDate];
    } else if (endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") <= date(?)';
        params = [endDate];
    }
    
    const sql = `
        SELECT 
            COUNT(DISTINCT s.id) as totalSales,
            COUNT(DISTINCT s.clientID) as uniqueClients,
            COALESCE(SUM(s.discountedPrice), 0) as totalRevenue,
            COALESCE(SUM(s.discount), 0) as totalDiscounts,
            COALESCE(AVG(s.discountedPrice), 0) as avgCheck
        FROM sales s
        ${dateFilter}
    `;
    
    db.get(sql, params, (err, row) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: row || {} });
    });
});

// Продажи по дням (для графика)
app.get('/api/reports/salesByDay', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    }
    
    const sql = `
        SELECT 
            date(s.date, "localtime") as date,
            COUNT(*) as salesCount,
            COALESCE(SUM(s.discountedPrice), 0) as revenue
        FROM sales s
        ${dateFilter}
        GROUP BY date(s.date, "localtime")
        ORDER BY date(s.date, "localtime")
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Топ товаров по продажам
app.get('/api/reports/topProducts', (req, res) => {
    const { startDate, endDate, limit = 10 } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    } else if (startDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?)';
        params = [startDate];
    }
    
    const sql = `
        SELECT 
            f.id,
            f.name,
            f.image_path,
            c.name as category_name,
            SUM(sf.quantity) as totalQuantity,
            SUM(sf.quantity * f.price) as totalRevenue
        FROM sales_flowers sf
        JOIN flowers f ON sf.flower = f.id
        JOIN sales s ON sf.saleID = s.id
        LEFT JOIN categories c ON f.category_id = c.id
        ${dateFilter}
        GROUP BY f.id
        ORDER BY totalRevenue DESC
        LIMIT ?
    `;
    
    params.push(parseInt(limit));
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Отчет по флористам
app.get('/api/reports/floristStats', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    } else if (startDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?)';
        params = [startDate];
    }
    
    const sql = `
        SELECT 
            u.id,
            u.FIO as name,
            COUNT(s.id) as salesCount,
            COALESCE(SUM(s.discountedPrice), 0) as totalRevenue,
            COALESCE(AVG(s.discountedPrice), 0) as avgCheck
        FROM users u
        LEFT JOIN sales s ON u.id = s.userID
        ${dateFilter}
        GROUP BY u.id
        ORDER BY totalRevenue DESC
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Отчет по категориям товаров
app.get('/api/reports/categoryStats', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    } else if (startDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?)';
        params = [startDate];
    }
    
    const sql = `
        SELECT 
            c.id,
            c.name,
            COUNT(sf.id) as salesCount,
            SUM(sf.quantity) as totalQuantity,
            SUM(sf.quantity * f.price) as totalRevenue
        FROM categories c
        LEFT JOIN flowers f ON c.id = f.category_id
        LEFT JOIN sales_flowers sf ON f.id = sf.flower
        LEFT JOIN sales s ON sf.saleID = s.id
        ${dateFilter}
        GROUP BY c.id
        ORDER BY totalRevenue DESC
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Детализация продаж по товарам (для графика по каждому товару)
app.get('/api/reports/productTimeline', (req, res) => {
    const { productId, startDate, endDate } = req.query;
    
    let params = [];
    let productFilter = '';
    let dateFilter = '';
    
    if (productId) {
        productFilter = 'AND sf.flower = ?';
        params.push(productId);
    }
    
    if (startDate && endDate) {
        dateFilter = 'AND date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params.push(startDate, endDate);
    } else if (startDate) {
        dateFilter = 'AND date(s.date, "localtime") >= date(?)';
        params.push(startDate);
    }
    
    const sql = `
        SELECT 
            date(s.date, "localtime") as date,
            f.name as productName,
            f.id as productId,
            SUM(sf.quantity) as quantity,
            SUM(sf.quantity * f.price) as revenue
        FROM sales_flowers sf
        JOIN flowers f ON sf.flower = f.id
        JOIN sales s ON sf.saleID = s.id
        WHERE 1=1 ${productFilter} ${dateFilter}
        GROUP BY date(s.date, "localtime"), f.id
        ORDER BY date(s.date, "localtime")
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Продажи по часам (для почасового анализа)
app.get('/api/reports/hourlyStats', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let params = [];
    let dateFilter = '';
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    }
    
    const sql = `
        SELECT 
            substr(time(s.date, "localtime"), 1, 2) as hour,
            COUNT(*) as salesCount,
            COALESCE(SUM(s.discountedPrice), 0) as revenue
        FROM sales s
        ${dateFilter}
        GROUP BY substr(time(s.date, "localtime"), 1, 2)
        ORDER BY hour
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Продажи по дням недели
app.get('/api/reports/dayOfWeekStats', (req, res) => {
    const { startDate, endDate } = req.query;
    
    let params = [];
    let dateFilter = '';
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    }
    
    const sql = `
        SELECT 
            CAST(strftime('%w', s.date, "localtime") AS INTEGER) as dayNum,
            CASE CAST(strftime('%w', s.date, "localtime") AS INTEGER)
                WHEN 0 THEN 'Воскресенье'
                WHEN 1 THEN 'Понедельник'
                WHEN 2 THEN 'Вторник'
                WHEN 3 THEN 'Среда'
                WHEN 4 THEN 'Четверг'
                WHEN 5 THEN 'Пятница'
                WHEN 6 THEN 'Суббота'
            END as dayName,
            COUNT(*) as salesCount,
            COALESCE(SUM(s.discountedPrice), 0) as revenue
        FROM sales s
        ${dateFilter}
        GROUP BY strftime('%w', s.date, "localtime")
        ORDER BY dayNum
    `;
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

// Топ клиентов
app.get('/api/reports/topClients', (req, res) => {
    const { startDate, endDate, limit = 10 } = req.query;
    
    let dateFilter = '';
    let params = [];
    
    if (startDate && endDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?) AND date(s.date, "localtime") <= date(?)';
        params = [startDate, endDate];
    } else if (startDate) {
        dateFilter = 'WHERE date(s.date, "localtime") >= date(?)';
        params = [startDate];
    }
    
    const sql = `
        SELECT 
            c.id,
            c.name,
            c.phoneNumber,
            COUNT(s.id) as salesCount,
            COALESCE(SUM(s.discountedPrice), 0) as totalSpent,
            COALESCE(c.bonuses, 0) as currentBonuses
        FROM clients c
        LEFT JOIN sales s ON c.id = s.clientID
        ${dateFilter}
        GROUP BY c.id
        ORDER BY totalSpent DESC
        LIMIT ?
    `;
    
    params.push(parseInt(limit));
    
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ info: rows || [] });
    });
});

app.get('/getClients', (req, res) => {
    const sql = `
        SELECT c.*,
               COUNT(s.id) as purchaseCount,
               COALESCE(SUM(s.discountedPrice), 0) as totalSpent
        FROM clients c
        LEFT JOIN sales s ON s.clientID = c.id
        GROUP BY c.id
        ORDER BY c.id DESC
    `
    db.all(sql, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ info: rows || [] })
    })
})

app.post('/addClient', (req, res) => {
    const { name, phoneNumber, bonuses } = req.body
    if (!name || !phoneNumber) return res.status(400).send({ message: 'Имя и телефон обязательны' })
    db.get(`SELECT id FROM clients WHERE phoneNumber = ?`, [phoneNumber], (err, row) => {
        if (row) return res.status(400).send({ message: 'Клиент с таким телефоном уже существует' })
        db.run(`INSERT INTO clients (name, phoneNumber, bonuses, surname) VALUES (?, ?, ?, ?)`,
            [name.trim(), phoneNumber.trim(), Number(bonuses) || 0, null],
            function (err2) {
                if (err2) return res.status(500).send({ error: err2.message })
                res.send({ id: this.lastID })
            }
        )
    })
})

app.put('/updateClient/:id', (req, res) => {
    const { name, phoneNumber, bonuses } = req.body
    if (!name || !phoneNumber) return res.status(400).send({ message: 'Имя и телефон обязательны' })
    db.run(`UPDATE clients SET name = ?, phoneNumber = ?, bonuses = ? WHERE id = ?`,
        [name.trim(), phoneNumber.trim(), Number(bonuses) || 0, req.params.id],
        err => {
            if (err) return res.status(500).send({ error: err.message })
            res.send({ ok: true })
        }
    )
})

app.delete('/deleteClient/:id', (req, res) => {
    db.run(`DELETE FROM clients WHERE id = ?`, [req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

// ─── ЗАКАЗЫ ИЗ ИНТЕРНЕТ-МАГАЗИНА ──────────────────────────────
app.get('/api/shop/orders', (req, res) => {
    const { status } = req.query
    let filter = ''
    const params = []
    if (status) {
        filter = 'WHERE o.status = ?'
        params.push(status)
    }
    const sql = `
        SELECT o.*
        FROM shop_orders o
        ${filter}
        ORDER BY o.created_at DESC
    `
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).send({ error: err.message })
        // Получаем товары для каждого заказа
        const getItems = (order, cb) => {
            db.all('SELECT * FROM shop_order_items WHERE order_id = ?', [order.id], (err2, items) => {
                if (err2) return cb(err2, [])
                const names = items.map(i => {
                    let name = 'Товар #' + i.product_id
                    if (i.name) name = i.name
                    return name + ' x' + i.quantity
                }).join(', ')
                cb(null, names)
            })
        }
        
        if (rows.length === 0) return res.send({ info: [] })
        
        let processed = 0
        rows.forEach(order => {
            getItems(order, (err2, items_list) => {
                order.items_list = items_list
                if (++processed === rows.length) {
                    res.send({ info: rows || [] })
                }
            })
        })
    })
})

app.put('/api/shop/orders/:id/status', (req, res) => {
    const { status } = req.body
    const valid = ['pending', 'confirmed', 'completed', 'cancelled']
    if (!valid.includes(status)) {
        return res.status(400).send({ message: 'Неверный статус' })
    }
    db.run(`UPDATE shop_orders SET status = ?, updated_at = datetime('now', 'localtime') WHERE id = ?`,
        [status, req.params.id],
        err => {
            if (err) return res.status(500).send({ error: err.message })
            res.send({ ok: true })
        }
    )
})

app.get('/api/shop/order/:id', (req, res) => {
    db.get('SELECT * FROM shop_orders WHERE id = ?', [req.params.id], (err, order) => {
        if (err) return res.status(500).send({ error: err.message })
        if (!order) return res.status(404).send({ error: 'Заказ не найден' })
        db.all('SELECT soi.*, f.image_path FROM shop_order_items soi LEFT JOIN flowers f ON soi.product_id = f.id AND soi.product_type = ? WHERE soi.order_id = ?', 
            ['flower', req.params.id], (err2, items) => {
            res.send({ order, items: items || [] })
        })
    })
})

app.post('/api/shop/order/:id/item', (req, res) => {
    const { product_id, product_type, quantity, price } = req.body
    const orderId = req.params.id
    db.run(`INSERT INTO shop_order_items (order_id, product_id, product_type, quantity, price) VALUES (?, ?, ?, ?, ?)`,
        [orderId, product_id, product_type, quantity || 1, price],
        err => {
            if (err) return res.status(500).send({ error: err.message })
            db.run(`UPDATE shop_orders SET total_amount = (
                SELECT COALESCE(SUM(price * quantity), 0) FROM shop_order_items WHERE order_id = ?
            ) WHERE id = ?`, [orderId, orderId])
            res.send({ ok: true })
        }
    )
})

app.delete('/api/shop/order/:id/item/:itemId', (req, res) => {
    db.run(`DELETE FROM shop_order_items WHERE id = ?`, [req.params.itemId], err => {
        if (err) return res.status(500).send({ error: err.message })
        const orderId = req.params.id
        db.run(`UPDATE shop_orders SET total_amount = (
            SELECT COALESCE(SUM(price * quantity), 0) FROM shop_order_items WHERE order_id = ?
        ) WHERE id = ?`, [orderId, orderId])
        res.send({ ok: true })
    })
})

app.put('/api/shop/orders/:id/photo', (req, res) => {
    const { photo } = req.body
    db.run(`UPDATE shop_orders SET photo_url = ? WHERE id = ?`, [photo, req.params.id], err => {
        if (err) return res.status(500).send({ error: err.message })
        res.send({ ok: true })
    })
})

app.post('/api/shop/order', (req, res) => {
    const { client_name, client_phone, delivery_address, delivery_date, delivery_time, payment_method, items, bonus_used } = req.body
    
    if (!client_name || !client_phone || !delivery_address || !items?.length) {
        return res.status(400).send({ error: 'Заполните все обязательные поля' })
    }
    
    const processItems = () => {
        let totalAmount = 0
        const itemsList = []
        let pending = items.length
        
        items.forEach(item => {
            let table = item.product_type === 'flower' ? 'flowers' : item.product_type === 'bouquet' ? 'bouquets' : 'packages'
            db.get('SELECT price, name FROM ' + table + ' WHERE id = ?', [item.product_id], (err, row) => {
                if (row) {
                    totalAmount += row.price * item.quantity
                    itemsList.push({ name: row.name, quantity: item.quantity, price: row.price })
                }
                if (--pending === 0) {
                    const bonusEarned = Math.floor(totalAmount * 0.05)
                    db.run(`INSERT INTO shop_orders (client_name, client_phone, delivery_address, delivery_date, delivery_time, payment_method, status, total_amount, bonus_used, bonus_earned)
                          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
                        [client_name, client_phone, delivery_address, delivery_date, delivery_time, payment_method || 'cash', totalAmount, bonus_used || 0, bonusEarned],
                        function (err) {
                            if (err) { console.error(err); return res.status(500).send({ error: 'Ошибка создания заказа' }) }
                            const orderId = this.lastID
                            itemsList.forEach(item => {
db.run(`INSERT INTO shop_order_items (order_id, name, quantity, price, product_type, product_id) VALUES (?, ?, ?, ?, ?, ?)`,
                        [orderId, item.name, item.quantity, item.price, item.product_type, item.product_id])
                            })
                            res.send({ success: true, orderId })
                        }
                    )
                }
            })
        })
    }
    
    processItems()
})
