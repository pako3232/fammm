const sqlite3 = require('sqlite3').verbose();
const https = require('https');
const fs = require('fs');
const path = require('path');

const db = new sqlite3.Database('./base.db');
const uploadsDir = path.join(__dirname, 'uploads');

// Создаем папку uploads если нет
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Ссылки на изображения для товаров (используем Unsplash source для случайных картинок)
const flowerImages = {
    1: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Роза
    2: 'https://images.unsplash.com/photo-1520763185298-1073aacb?w=300&h=300&fit=crop', // Тюльпан
    3: 'https://images.unsplash.com/photo-1563241527-3004b7be0fee?w=300&h=300&fit=crop', // Гербера
    6: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Пион
    7: 'https://images.unsplash.com/photo-1561154406-4a0171e53fa5?w=300&h=300&fit=crop', // Хризантема
    8: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=300&h=300&fit=crop', // Гвоздика
    9: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=300&h=300&fit=crop', // Лилия
    10: 'https://images.unsplash.com/photo-1562654501-a0ccc0fc3fb1?w=300&h=300&fit=crop', // Эвкалипт
    11: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=300&h=300&fit=crop', // Лаванда
    12: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Физалис
    13: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop', // Кактус
    14: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Фиалка
    15: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop', // Толстянка
    16: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Мишка 20см
    17: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Мишка 30см
    18: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Заяц
    19: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=300&h=300&fit=crop', // Ваза керамическая
    20: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=300&h=300&fit=crop', // Ваза стеклянная
    21: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=300&h=300&fit=crop', // Горшок пластиковый
    22: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Лента атласная
    23: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Бумага упаковочная
    24: 'https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=300&h=300&fit=crop', // Коробка для букета
    25: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=300&h=300&fit=crop', // Колокольчик
    26: 'https://images.unsplash.com/photo-1561154406-4a0171e53fa5?w=300&h=300&fit=crop'  // Lily
};

// Функция для скачивания изображения
function downloadImage(url, filename) {
    return new Promise((resolve, reject) => {
        const filepath = path.join(uploadsDir, filename);
        
        // Проверяем, есть ли уже файл
        if (fs.existsSync(filepath)) {
            console.log(`Файл ${filename} уже существует, пропускаем`);
            resolve(filename);
            return;
        }
        
        const file = fs.createWriteStream(filepath);
        
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                console.warn(`Не удалось скачать ${url}, статус: ${response.statusCode}`);
                resolve(null);
                return;
            }
            
            response.pipe(file);
            
            file.on('finish', () => {
                file.close();
                console.log(`Скачано: ${filename}`);
                resolve(filename);
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => {});
            console.error(`Ошибка при скачивании ${url}:`, err.message);
            resolve(null);
        });
    });
}

// Основная функция
async function main() {
    console.log('Начинаем загрузку изображений для товаров...');
    
    // Получаем все товары
    db.all('SELECT id, name FROM flowers', async (err, flowers) => {
        if (err) {
            console.error('Ошибка при получении товаров:', err);
            db.close();
            return;
        }
        
        console.log(`Найдено товаров: ${flowers.length}`);
        
        const updates = [];
        
        for (const flower of flowers) {
            const imageUrl = flowerImages[flower.id];
            if (!imageUrl) {
                console.log(`Нет изображения для товара ID ${flower.id} (${flower.name})`);
                continue;
            }
            
            const ext = path.extname(new URL(imageUrl).pathname) || '.jpg';
            const filename = `flower_${flower.id}${ext}`;
            
            const downloadedFilename = await downloadImage(imageUrl, filename);
            if (downloadedFilename) {
                updates.push({ id: flower.id, image_path: downloadedFilename });
            }
        }
        
        // Обновляем базу данных
        if (updates.length > 0) {
            console.log(`\nОбновляем базу данных (${updates.length} товаров)...`);
            
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');
                
                updates.forEach(({ id, image_path }) => {
                    db.run('UPDATE flowers SET image_path = ? WHERE id = ?', [image_path, id]);
                });
                
                db.run('COMMIT', (err) => {
                    if (err) {
                        console.error('Ошибка при обновлении:', err);
                        db.run('ROLLBACK');
                    } else {
                        console.log('База данных обновлена!');
                        
                        // Проверяем результат
                        db.all('SELECT id, name, image_path FROM flowers ORDER BY id', (err, rows) => {
                            if (!err) {
                                console.log('\nРезультат:');
                                rows.forEach(row => {
                                    console.log(`${row.id} | ${row.name} | ${row.image_path || 'нет'}`);
                                });
                            }
                            db.close();
                        });
                    }
                });
            });
        } else {
            console.log('Не удалось скачать ни одного изображения');
            db.close();
        }
    });
}

main();