-- Обновляем количество товаров на складе
UPDATE flowers SET quantity = 100 WHERE id = 1;  -- Роза
UPDATE flowers SET quantity = 150 WHERE id = 2;  -- Тюльпан
UPDATE flowers SET quantity = 80 WHERE id = 3;   -- Гербера
UPDATE flowers SET quantity = 60 WHERE id = 4;   -- Колокольчик
UPDATE flowers SET quantity = 50 WHERE id = 6;   -- ааафы

-- Добавляем больше товаров в разные категории
INSERT INTO flowers (name, price, unit, category_id, quantity) VALUES 
    ('Пион', 500, 'шт', 1, 40),
    ('Хризантема', 250, 'шт', 1, 70),
    ('Лилия', 400, 'шт', 1, 35),
    ('Гвоздика', 150, 'шт', 1, 90),
    ('Эвкалипт', 200, 'шт', 5, 60),
    ('Лаванда', 180, 'шт', 5, 45),
    ('Физалис', 120, 'шт', 5, 55),
    ('Кактус', 350, 'шт', 4, 25),
    ('Фиалка', 200, 'шт', 4, 40),
    ('Толстянка', 300, 'шт', 4, 30),
    ('Мишка 20см', 800, 'шт', 6, 20),
    ('Мишка 30см', 1200, 'шт', 6, 15),
    ('Заяц', 600, 'шт', 6, 25),
    ('Ваза керамическая', 500, 'шт', 7, 15),
    ('Ваза стеклянная', 350, 'шт', 7, 20),
    ('Горшок пластиковый', 100, 'шт', 7, 50),
    ('Лента атласная', 50, 'м', 3, 200),
    ('Бумага упаковочная', 150, 'лист', 2, 100),
    ('Коробка для букета', 250, 'шт', 2, 30);

-- Добавляем больше клиентов
INSERT INTO clients (name, surname, phoneNumber, bonuses) VALUES 
    ('Иван', 'Петров', '79001234567', 500),
    ('Мария', 'Сидорова', '79001234568', 1200),
    ('Алексей', 'Иванов', '79001234569', 800),
    ('Елена', 'Смирнова', '79001234570', 300),
    ('Дмитрий', 'Козлов', '79001234571', 1500),
    ('Ольга', 'Морозова', '79001234572', 600),
    ('Андрей', 'Волков', '79001234573', 900),
    ('Наталья', 'Лебедева', '79001234574', 400),
    ('Сергей', 'Соколов', '79001234575', 1100),
    ('Анна', 'Новикова', '79001234576', 700);

-- Добавляем продажи за разные даты (за последний месяц)
-- Продажа 1: Розы (3 шт) + упаковка крафт
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 600, 600, 1, 1, '2026-03-10 10:30:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (1, 3, 45);

-- Продажа 2: Тюльпаны (5 шт) + упаковка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 50, 0, 500, 450, 2, 1, '2026-03-11 14:15:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (2, 5, 46);

-- Продажа 3: Герберы (2 шт) + пионы (3 шт)
INSERT INTO sales (packageID, discount, DeliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 200, 1900, 2100, 3, 2, '2026-03-12 09:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (3, 2, 47), (8, 3, 47);

-- Продажа 4: Лилии (4 шт) + хризантемы (6 шт) + доставка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 100, 300, 2900, 3100, 4, 1, '2026-03-13 16:45:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (9, 4, 48), (7, 6, 48);

-- Продажа 5: Гвоздики (10 шт) для большого букета
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 0, 0, 1500, 1500, 5, 1, '2026-03-14 11:20:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (10, 10, 49);

-- Продажа 6: Мишка 30см + розы (3 шт)
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 1800, 1800, 6, 2, '2026-03-15 13:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (12, 1, 50), (1, 3, 50);

-- Продажа 7: Ваза керамическая + комнатное растение
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 50, 0, 850, 800, 7, 1, '2026-03-16 10:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (14, 1, 51), (10, 1, 51);

-- Продажа 8: Эвкалипт (5 шт) + лаванда (3 шт) - сухоцветы
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 0, 0, 1540, 1540, 8, 1, '2026-03-17 15:30:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (6, 5, 52), (7, 3, 52);

-- Продажа 9: Кактус + фиалка + горшок
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 650, 650, 9, 2, '2026-03-18 12:15:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (9, 1, 53), (10, 1, 53), (17, 1, 53);

-- Продажа 10: Большая смешанная продажа
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 200, 500, 4500, 4800, 10, 1, '2026-03-19 09:45:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (1, 5, 54), (8, 3, 54), (9, 2, 54), (11, 2, 54);

-- Продажа 11: Розы (10 шт) + упаковка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 100, 0, 2000, 1900, 1, 1, '2026-03-20 14:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (1, 10, 55);

-- Продажа 12: Тюльпаны (15 шт) + хризантемы (5 шт)
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 0, 200, 2750, 2950, 2, 2, '2026-03-21 11:30:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (2, 15, 56), (7, 5, 56);

-- Продажа 13: Мишка 20см + зайцы (2 шт)
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 2000, 2000, 3, 1, '2026-03-22 16:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (11, 1, 57), (13, 2, 57);

-- Продажа 14: Лилии (6 шт) + герберы (4 шт) + доставка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 150, 300, 3400, 3550, 4, 2, '2026-03-23 10:20:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (9, 6, 58), (3, 4, 58);

-- Продажа 15: Гвоздики (20 шт) + лента
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 3100, 3100, 5, 1, '2026-03-24 13:45:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (10, 20, 59), (18, 2, 59);

-- Продажа 16: Ваза стеклянная + 2 вазы керамические
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 100, 0, 1350, 1250, 6, 2, '2026-03-25 15:10:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (15, 1, 60), (14, 2, 60);

-- Продажа 17: Физалис (10 шт) + эвкалипт (5 шт)
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 0, 0, 2200, 2200, 7, 1, '2026-03-26 09:30:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (8, 10, 61), (6, 5, 61);

-- Продажа 18: Толстянка + кактус + 3 горшка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 50, 0, 950, 900, 8, 1, '2026-03-27 12:00:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (11, 1, 62), (9, 1, 62), (17, 3, 62);

-- Продажа 19: Пионы (5 шт) + розы (5 шт) + упаковка
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (2, 0, 200, 3750, 3950, 9, 2, '2026-03-28 14:30:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (6, 5, 63), (1, 5, 63);

-- Продажа 20: Лаванда (8 шт) + сухоцветы
INSERT INTO sales (packageID, discount, deliverPrice, price, discountedPrice, clientID, userID, date) 
VALUES (1, 100, 0, 2240, 2140, 10, 1, '2026-03-29 11:15:00');
INSERT INTO sales_flowers (flower, quantity, saleID) VALUES (7, 8, 64), (8, 4, 64);

-- Добавляем несколько списаний
INSERT INTO writeoffs (flowerID, quantity, reason, note, date, userID) VALUES 
    (1, 5, 'Повреждены', 'Повреждены при доставке', '2026-03-15 10:00:00', 1),
    (2, 10, 'Истёк срок', 'Увядшие цветы', '2026-03-18 14:00:00', 2),
    (3, 3, 'Брак', 'Дефект упаковки', '2026-03-20 09:00:00', 1),
    (7, 5, 'Повреждены', 'Сломаны при хранении', '2026-03-22 16:00:00', 1),
    (10, 8, 'Истёк срок', 'Увядшие цветы', '2026-03-25 11:00:00', 2);

-- Добавляем букеты
INSERT INTO bouquets (name, price, image_path) VALUES 
    ('Весенний букет', 1500, NULL),
    ('Романтика', 2500, NULL),
    ('Солнечный день', 1800, NULL),
    ('Нежность', 2000, NULL),
    ('Яркий микс', 1200, NULL);

-- Состав букетов
INSERT INTO bouquet_composition (bouquetID, flowerID, quantity) VALUES 
    (1, 2, 5), (1, 7, 3), (1, 6, 2),  -- Весенний: тюльпаны, хризантемы, пионы
    (2, 1, 11), (2, 18, 2),            -- Романтика: 11 роз + упаковка
    (3, 3, 5), (3, 10, 5),             -- Солнечный: герберы + гвоздики
    (4, 9, 3), (4, 7, 5),              -- Нежность: лилии + хризантемы
    (5, 2, 3), (5, 3, 3), (5, 10, 3);  -- Яркий микс: тюльпаны, герберы, гвоздики